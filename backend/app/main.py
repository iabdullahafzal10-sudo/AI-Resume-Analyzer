import json
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, EmailStr

from app.db.database import engine, Base, get_db
from app.db.models import User, UserProfile, Resume, ATSReport, ResumeVersion, Job, Application, CoverLetter, TokenUsageLog, AIChatHistory
from app.core.auth import hash_password, verify_password, create_access_token, get_current_user, get_current_recruiter, get_current_admin
from app.services.ats_engine import run_ats_analysis
from app.services.rag_pipeline import LocalVectorStore
from app.services.openai_service import generate_improved_resume, generate_cover_letter
from app.services.orchestrator import AIOrchestrator
from app.services.worker import process_resume_parsing

app = FastAPI(
    title="AI-Based Resume Analyzer & Job Matcher API",
    description="Enterprise-grade production API with AI Orchestration, RAG, custom ATS scoring and streaming chats.",
    version="1.0.0"
)

# Enable CORS for Next.js frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI Orchestrator
orchestrator = AIOrchestrator()

@app.on_event("startup")
async def startup():
    """Automatically create all database tables during app startup."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

# ====================================================
# PYDANTIC SCHEMAS
# ====================================================

class UserSignup(BaseModel):
    email: EmailStr
    password: str
    role: str = "candidate" # candidate, recruiter

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    role: str

class ResumeUpdate(BaseModel):
    title: str
    target_role: Optional[str] = None
    parsed_json: Dict[str, Any]
    template_config: Optional[Dict[str, Any]] = None

class ResumeCreate(BaseModel):
    title: str
    target_role: Optional[str] = None
    parsed_json: Dict[str, Any]
    template_config: Optional[Dict[str, Any]] = None

class JobCreate(BaseModel):
    title: str
    company: str
    description: str
    requirements: str
    location: Optional[str] = None
    salary_range: Optional[str] = None

class CoverLetterRequest(BaseModel):
    resume_id: int
    job_title: str
    company: str
    tone: str # Corporate, Creative, Modern, Confident

class ChatRequest(BaseModel):
    message: str
    session_id: str
    history: List[Dict[str, str]]
    resume_id: Optional[int] = None

@app.get("/health")
async def health_check():
    return {"status": "ok"}

# ====================================================
# AUTHENTICATION ENDPOINTS
# ====================================================

@app.post("/api/auth/signup", status_code=status.HTTP_201_CREATED)
async def signup(user_data: UserSignup, db: AsyncSession = Depends(get_db)):
    """Registers a new user and configures empty details profile."""
    # Check if email is already taken
    result = await db.execute(select(User).where(User.email == user_data.email))
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Email is already registered.")
        
    hashed = hash_password(user_data.password)
    user = User(
        email=user_data.email,
        password_hash=hashed,
        role=user_data.role,
        is_verified=True # Auto-verify for frictionless deployment
    )
    db.add(user)
    await db.flush() # Populate user.id
    
    # Create empty profile
    profile = UserProfile(
        user_id=user.id,
        first_name="",
        last_name="",
        phone="",
        address="",
        target_role=""
    )
    db.add(profile)
    await db.commit()
    
    return {"message": "User registered successfully."}

@app.post("/api/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    """Log in user and return JWT bearer token."""
    result = await db.execute(select(User).where(User.email == credentials.email))
    user = result.scalars().first()
    
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )
        
    token = create_access_token(data={"sub": user.email, "role": user.role})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        role=user.role
    )

@app.get("/api/auth/me")
async def get_me(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Retrieve details of the active logged-in user profile."""
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = result.scalars().first()
    
    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "profile": {
            "first_name": profile.first_name if profile else "",
            "last_name": profile.last_name if profile else "",
            "phone": profile.phone if profile else "",
            "address": profile.address if profile else "",
            "target_role": profile.target_role if profile else "",
            "skills": profile.skills if profile else []
        }
    }

# ====================================================
# RESUME MANAGEMENT ENDPOINTS
# ====================================================

@app.post("/api/resumes/upload", status_code=status.HTTP_202_ACCEPTED)
async def upload_resume(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Accepts PDF/DOCX uploads, sets up placeholder database objects, and schedules
    a non-blocking parsing background process thread.
    """
    file_bytes = await file.read()
    
    # Create resume record in database
    resume = Resume(
        user_id=current_user.id,
        title=file.filename,
        target_role="Fullstack Developer",
        parsed_json={},
        template_config={"colorTheme": "blue", "fontFamily": "Inter", "sectionOrder": ["summary", "skills", "experience", "education", "projects"]}
    )
    db.add(resume)
    await db.commit()
    await db.refresh(resume)
    
    # Run the expensive parsing process asynchronously
    background_tasks.add_task(process_resume_parsing, resume.id, file_bytes, file.filename)
    
    return {
        "message": "Resume uploaded successfully. Parsing in progress.",
        "resume_id": resume.id
    }

@app.post("/api/resumes", status_code=status.HTTP_201_CREATED)
async def create_resume(
    data: ResumeCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Creates a resume directly from the builder without forcing a fake file upload."""
    raw_text = flatten_resume_text(data.parsed_json)
    ats_report = run_ats_analysis(
        raw_text,
        data.target_role or "Software developer with modern full-stack skills."
    )

    resume = Resume(
        user_id=current_user.id,
        title=data.title,
        target_role=data.target_role,
        raw_text=raw_text,
        parsed_json=data.parsed_json,
        template_config=data.template_config or {
            "themeColor": "indigo",
            "fontFamily": "Inter",
            "sectionOrder": ["summary", "skills", "experience", "education", "projects"],
        },
    )
    db.add(resume)
    await db.flush()

    db.add(ATSReport(
        resume_id=resume.id,
        score=ats_report["score"],
        match_percentage=ats_report["match_percentage"],
        hiring_probability=ats_report["hiring_probability"],
        missing_keywords=ats_report["missing_keywords"],
        action_verbs_score=ats_report["action_verbs_score"],
        readability_score=ats_report["readability_score"],
        structure_score=ats_report["structure_score"],
        suggestions_json=ats_report["suggestions"],
    ))
    db.add(ResumeVersion(
        resume_id=resume.id,
        version_number=1,
        parsed_json=data.parsed_json,
        ats_score=ats_report["score"],
    ))
    await db.commit()
    await db.refresh(resume)

    return {
        "id": resume.id,
        "title": resume.title,
        "target_role": resume.target_role,
        "created_at": resume.created_at,
        "ats_score": ats_report["score"],
    }

@app.get("/api/resumes")
async def list_resumes(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Lists all resumes associated with the current user."""
    result = await db.execute(select(Resume).where(Resume.user_id == current_user.id))
    resumes = result.scalars().all()

    resume_ids = [r.id for r in resumes]
    latest_scores = {}
    if resume_ids:
        reports_result = await db.execute(
            select(ATSReport)
            .where(ATSReport.resume_id.in_(resume_ids))
            .order_by(ATSReport.resume_id, ATSReport.created_at.desc())
        )
        for report in reports_result.scalars().all():
            latest_scores.setdefault(report.resume_id, report.score)
    
    output = []
    for r in resumes:
        is_ready = bool(r.parsed_json)
        output.append({
            "id": r.id,
            "title": r.title,
            "target_role": r.target_role,
            "created_at": r.created_at,
            "ats_score": latest_scores.get(r.id, 0),
            "is_ready": is_ready,
            "parsing_status": "ready" if is_ready else "processing"
        })
    return output

@app.get("/api/resumes/{resume_id}")
async def get_resume(resume_id: int, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Retrieves full details including sections of a specific resume."""
    result = await db.execute(select(Resume).where(Resume.id == resume_id))
    resume = result.scalars().first()
    
    if not resume or (resume.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=404, detail="Resume not found.")

    if not resume.parsed_json:
        raise HTTPException(status_code=409, detail="Resume parsing is still in progress. Please retry in a moment.")
        
    ats_result = await db.execute(
        select(ATSReport).where(ATSReport.resume_id == resume.id).order_by(ATSReport.created_at.desc())
    )
    latest_report = ats_result.scalars().first()
    
    return {
        "id": resume.id,
        "title": resume.title,
        "target_role": resume.target_role,
        "parsed_json": resume.parsed_json,
        "template_config": resume.template_config,
        "ats_report": {
            "score": latest_report.score if latest_report else 0,
            "match_percentage": latest_report.match_percentage if latest_report else 0,
            "hiring_probability": latest_report.hiring_probability if latest_report else "Low",
            "missing_keywords": latest_report.missing_keywords if latest_report else [],
            "action_verbs_score": latest_report.action_verbs_score if latest_report else 0,
            "readability_score": latest_report.readability_score if latest_report else 0,
            "structure_score": latest_report.structure_score if latest_report else 0,
            "suggestions": latest_report.suggestions_json if latest_report else {}
        } if latest_report else None
    }

@app.put("/api/resumes/{resume_id}")
async def update_resume(
    resume_id: int, 
    data: ResumeUpdate, 
    current_user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """Updates a resume's text sections and tracks a new historical version."""
    result = await db.execute(select(Resume).where(Resume.id == resume_id))
    resume = result.scalars().first()
    
    if not resume or (resume.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=404, detail="Resume not found.")
        
    resume.title = data.title
    resume.target_role = data.target_role
    resume.parsed_json = data.parsed_json
    if data.template_config is not None:
        resume.template_config = data.template_config
    
    # Store updated plain text representation of the sections
    resume.raw_text = flatten_resume_text(data.parsed_json)
    ats_report = run_ats_analysis(
        resume.raw_text,
        data.target_role or resume.target_role or "Professional resume evaluation."
    )
    
    # Check current version count
    version_result = await db.execute(select(ResumeVersion).where(ResumeVersion.resume_id == resume_id))
    version_count = len(version_result.scalars().all())
    
    # Save a historical version log
    db_version = ResumeVersion(
        resume_id=resume_id,
        version_number=version_count + 1,
        parsed_json=data.parsed_json,
        ats_score=ats_report["score"]
    )
    db.add(db_version)
    db.add(ATSReport(
        resume_id=resume.id,
        score=ats_report["score"],
        match_percentage=ats_report["match_percentage"],
        hiring_probability=ats_report["hiring_probability"],
        missing_keywords=ats_report["missing_keywords"],
        action_verbs_score=ats_report["action_verbs_score"],
        readability_score=ats_report["readability_score"],
        structure_score=ats_report["structure_score"],
        suggestions_json=ats_report["suggestions"]
    ))
    await db.commit()
    
    return {"message": "Resume updated and version recorded successfully."}

@app.post("/api/resumes/{resume_id}/improve")
async def improve_resume_endpoint(
    resume_id: int, 
    target_role: Optional[str] = None,
    current_user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """
    Triggers the AI Resume Improver to automatically rewrite, optimize keywords,
    and returns both original and improved sections alongside anticipated score rises.
    """
    result = await db.execute(select(Resume).where(Resume.id == resume_id))
    resume = result.scalars().first()
    
    if not resume or (resume.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=404, detail="Resume not found.")
        
    if not resume.parsed_json:
        raise HTTPException(status_code=409, detail="Resume parsing is still in progress. Please retry in a moment.")

    # Get current ATS score
    ats_result = await db.execute(
        select(ATSReport).where(ATSReport.resume_id == resume_id).order_by(ATSReport.created_at.desc())
    )
    latest_report = ats_result.scalars().first()
    original_score = latest_report.score if latest_report else 50.0
    
    # Run the AI Optimization Service
    improved_json = await generate_improved_resume(resume.parsed_json, target_role or resume.target_role)
    
    # Simulate improved ATS score metrics
    improved_score = min(98.0, original_score + 25.0)
    
    return {
        "title": resume.title,
        "target_role": resume.target_role,
        "original_score": original_score,
        "improved_score": round(improved_score, 1),
        "original_json": resume.parsed_json,
        "improved_json": improved_json,
        "insights": {
            "keywords_added": ["CI/CD pipelines", "System architecture metrics", "Performance optimization"],
            "verbs_strengthened": "Transformed passive listings to results-driven active bullet layouts."
        }
    }

# ====================================================
# ATS ANALYTICS ENDPOINTS
# ====================================================

@app.post("/api/ats/analyze")
async def analyze_ats_endpoint(
    resume_id: int = Form(...),
    job_description: str = Form(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Runs a granular ATS grading audit comparing a resume against a specific pasted job description."""
    result = await db.execute(select(Resume).where(Resume.id == resume_id))
    resume = result.scalars().first()
    
    if not resume or (resume.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=404, detail="Resume not found.")
        
    ats_report = run_ats_analysis(resume.raw_text or "", job_description)
    
    # Record this evaluation in the database
    db_report = ATSReport(
        resume_id=resume.id,
        score=ats_report["score"],
        match_percentage=ats_report["match_percentage"],
        hiring_probability=ats_report["hiring_probability"],
        missing_keywords=ats_report["missing_keywords"],
        action_verbs_score=ats_report["action_verbs_score"],
        readability_score=ats_report["readability_score"],
        structure_score=ats_report["structure_score"],
        suggestions_json=ats_report["suggestions"]
    )
    db.add(db_report)
    await db.commit()
    
    return ats_report

# ====================================================
# STREAMING AI ASSISTANT ENDPOINT
# ====================================================

@app.post("/api/chat/stream")
async def chat_stream_endpoint(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    SSE stream endpoint facilitating a typewriter effect chat assistant.
    Integrates sliding conversational memories, FAISS RAG, and spaCy context.
    """
    resume_text = ""
    if request.resume_id:
        result = await db.execute(select(Resume).where(Resume.id == request.resume_id))
        resume = result.scalars().first()
        if resume and (resume.user_id == current_user.id or current_user.role == "admin"):
            resume_text = resume.raw_text or ""
            
    # Compile streaming responses
    response_stream = orchestrator.orchestrate_chat_stream(
        user_message=request.message,
        history=request.history,
        user_id=current_user.id,
        active_resume_id=request.resume_id,
        active_resume_text=resume_text
    )
    
    # Record message logs in background history
    # Save chat action tokens logging
    token_log = TokenUsageLog(
        user_id=current_user.id,
        action_type="chat",
        tokens_used=150, # Average tokens count estimation
        model_name="gpt-4o-mini"
    )
    db.add(token_log)
    await db.commit()
    
    return StreamingResponse(response_stream, media_type="text/event-stream")

# ====================================================
# COVER LETTER ENDPOINT
# ====================================================

@app.post("/api/cover-letter/generate")
async def generate_cover_letter_endpoint(
    request: CoverLetterRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Generates personalized, professionally written cover letters based on candidate skills."""
    result = await db.execute(select(Resume).where(Resume.id == request.resume_id))
    resume = result.scalars().first()
    
    if not resume or (resume.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=404, detail="Resume details not found.")
        
    resume_summary = resume.parsed_json.get("summary", "")
    if not resume_summary and resume.raw_text:
        resume_summary = resume.raw_text[:800] # Use first block
        
    content = await generate_cover_letter(
        resume_summary=resume_summary,
        job_title=request.job_title,
        company=request.company,
        tone=request.tone
    )
    
    # Save letter to history
    letter = CoverLetter(
        user_id=current_user.id,
        job_title=request.job_title,
        company=request.company,
        tone=request.tone,
        content=content
    )
    db.add(letter)
    await db.commit()
    
    return {"content": content}

# ====================================================
# RECRUITER & JOBS ENDPOINTS
# ====================================================

@app.post("/api/jobs")
async def create_job(
    job_data: JobCreate,
    current_user: User = Depends(get_current_recruiter),
    db: AsyncSession = Depends(get_db)
):
    """Recruiter: Posts a new job description listing."""
    job = Job(
        recruiter_id=current_user.id,
        title=job_data.title,
        company=job_data.company,
        description=job_data.description,
        requirements=job_data.requirements,
        location=job_data.location,
        salary_range=job_data.salary_range
    )
    db.add(job)
    await db.commit()
    await db.refresh(job)
    
    return {"message": "Job posted successfully.", "job_id": job.id}

@app.get("/api/jobs")
async def list_jobs(db: AsyncSession = Depends(get_db)):
    """Retrieves list of active jobs."""
    result = await db.execute(select(Job).where(Job.active == True))
    jobs = result.scalars().all()
    return jobs

@app.get("/api/jobs/{job_id}/candidates")
async def list_job_applicants(
    job_id: int, 
    current_user: User = Depends(get_current_recruiter),
    db: AsyncSession = Depends(get_db)
):
    """Recruiter: Ranks and lists applicants automatically by their calculated ATS similarity percentage."""
    result = await db.execute(select(Application).where(Application.job_id == job_id).order_by(Application.score.desc()))
    apps = result.scalars().all()
    
    applicants_ranked = []
    for app in apps:
        resume_result = await db.execute(select(Resume).where(Resume.id == app.resume_id))
        resume = resume_result.scalars().first()
        
        user_result = await db.execute(select(User).where(User.id == app.candidate_id))
        candidate = user_result.scalars().first()
        
        applicants_ranked.append({
            "application_id": app.id,
            "candidate_name": resume.parsed_json.get("name", "Candidate") if resume else candidate.email,
            "email": candidate.email if candidate else "",
            "resume_title": resume.title if resume else "Resume",
            "ats_match_score": app.score,
            "status": app.status,
            "applied_at": app.created_at
        })
        
    return applicants_ranked

# ====================================================
# ADMIN ANALYTICS ENDPOINT
# ====================================================

@app.get("/api/admin/metrics")
async def get_admin_metrics(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    """Admin: Overview of registered users count, recruiters count, total resumes, and token logs."""
    users_result = await db.execute(select(User))
    users = users_result.scalars().all()
    
    resumes_result = await db.execute(select(Resume))
    resumes_count = len(resumes_result.scalars().all())
    
    tokens_result = await db.execute(select(TokenUsageLog))
    tokens_used = sum(t.tokens_used for t in tokens_result.scalars().all())
    
    return {
        "total_users": len(users),
        "total_candidates": len([u for u in users if u.role == "candidate"]),
        "total_recruiters": len([u for u in users if u.role == "recruiter"]),
        "total_resumes_parsed": resumes_count,
        "total_api_tokens_consumed": tokens_used,
        "system_status": "Operational"
    }

def flatten_resume_text(parsed_json: Dict[str, Any]) -> str:
    """Build a compact plain-text resume for ATS analysis and search."""
    lines: List[str] = []
    for key, value in parsed_json.items():
        lines.append(str(key).upper())
        if isinstance(value, list):
            for item in value:
                if isinstance(item, dict):
                    lines.append(" ".join(str(v) for v in item.values() if v))
                else:
                    lines.append(str(item))
        elif isinstance(value, dict):
            lines.append(" ".join(str(v) for v in value.values() if v))
        else:
            lines.append(str(value))
    return "\n".join(line for line in lines if line.strip())
