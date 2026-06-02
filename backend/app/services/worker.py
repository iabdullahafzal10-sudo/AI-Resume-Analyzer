import os
import re
import json
import logging
from typing import Dict, Any, Optional
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from ..db.database import AsyncSessionLocal
from ..db.models import Resume, ATSReport, ResumeVersion
from .ats_engine import run_ats_analysis
from .rag_pipeline import extract_text_from_pdf, extract_text_from_docx, chunk_text, LocalVectorStore

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("BackgroundWorker")

# Initialize Vector store
vector_store = LocalVectorStore()

# CELERY OPTIONAL CONFIGURATION
CELERY_BROKER_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
celery_app = None

try:
    from celery import Celery
    celery_app = Celery("ai_resume_workers", broker=CELERY_BROKER_URL, backend=CELERY_BROKER_URL)
    celery_app.conf.update(
        task_serializer="json",
        accept_content=["json"],
        result_serializer="json",
        timezone="UTC",
        enable_utc=True,
    )
    logger.info("Celery task queue initialized successfully.")
except Exception:
    logger.warning("Celery library not loaded. Falling back to native async task workers.")
    celery_app = None

# CORE BACKGROUND WORKER LOGIC (REUSABLE IN BOTH CELERY AND ASYNCIO FALLBACKS)

async def process_resume_parsing(resume_id: int, file_bytes: bytes, file_name: str) -> Dict[str, Any]:
    """
    Asynchronous task:
    1. Detects file type and extracts text (PDF or Word DOCX).
    2. Runs initial spaCy ATS analysis to extract skills and layout stats.
    3. Chunks the text and stores embeddings inside FAISS vector search database.
    4. Automatically generates structured JSON sections via rule-based parsers.
    5. Saves results to the PostgreSQL database.
    """
    logger.info(f"Starting background parsing task for Resume #{resume_id}")
    
    file_ext = os.path.splitext(file_name)[1].lower()
    
    # 1. Text Extraction
    raw_text = ""
    try:
        if file_ext == ".pdf":
            raw_text = extract_text_from_pdf(file_bytes)
        elif file_ext in [".docx", ".doc"]:
            raw_text = extract_text_from_docx(file_bytes)
        else:
            raw_text = file_bytes.decode("utf-8", errors="ignore")
    except Exception as e:
        logger.error(f"Error extracting text from Resume #{resume_id}: {str(e)}")
        raw_text = "Failed to parse document text content."

    # Fallback to default raw structure if text is empty
    if not raw_text.strip():
        raw_text = "Empty Resume Document."

    # 2. Rule-based parse to structured JSON
    parsed_json = parse_text_to_sections(raw_text)
    
    # 3. Add to FAISS Vector store for RAG
    async with AsyncSessionLocal() as db:
        try:
            # Get user_id to associate metadata
            result = await db.execute(select(Resume).where(Resume.id == resume_id))
            resume = result.scalars().first()
            
            if resume:
                resume.raw_text = raw_text
                resume.parsed_json = parsed_json
                resume.title = file_name
                
                # Run initial ATS analysis with generic developer job description
                generic_jd = "Senior Software Developer with expertise in full-stack architectures, databases, and microservices."
                ats_report = run_ats_analysis(raw_text, generic_jd)
                
                # Write to database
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
                
                # Keep background parsing responsive: index the strongest first chunks only.
                chunks = chunk_text(raw_text)[:24]
                metadata = [{"user_id": resume.user_id, "resume_id": resume_id} for _ in chunks]
                try:
                    vector_store.add_documents(chunks, metadata)
                except Exception as e:
                    logger.warning(f"Vector indexing skipped for Resume #{resume_id}: {str(e)}")
                
                # Create initial version
                db_version = ResumeVersion(
                    resume_id=resume_id,
                    version_number=1,
                    parsed_json=parsed_json,
                    ats_score=ats_report["score"]
                )
                db.add(db_version)
                
                await db.commit()
                logger.info(f"Background parsing task for Resume #{resume_id} completed successfully.")
                return {"status": "success", "ats_score": ats_report["score"]}
        except Exception as e:
            await db.rollback()
            logger.error(f"Error saving parsing results for Resume #{resume_id}: {str(e)}")
            return {"status": "error", "detail": str(e)}
            
    return {"status": "failed", "detail": "Resume record not found."}

def parse_text_to_sections(text: str) -> Dict[str, Any]:
    """Helper: Basic semantic segment compiler that divides text blocks into JSON keys."""
    text_lower = text.lower()
    
    sections = {
        "name": "",
        "contact": {},
        "skills": [],
        "experience": [],
        "education": [],
        "projects": []
    }
    
    # Try to extract name and email
    email_match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text)
    if email_match:
        sections["contact"]["email"] = email_match.group(0)
        
    phone_match = re.search(r"\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}", text)
    if phone_match:
        sections["contact"]["phone"] = phone_match.group(0)
        
    # Extract line-by-line details
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    if lines:
        sections["name"] = lines[0]
        
    # Extract Skills by basic line keywords matching
    skills_list = []
    experience_list = []
    education_list = []
    
    current_section = None
    
    for line in lines:
        line_lower = line.lower()
        if "skill" in line_lower and len(line) < 30:
            current_section = "skills"
            continue
        elif ("experience" in line_lower or "employment" in line_lower or "history" in line_lower) and len(line) < 30:
            current_section = "experience"
            continue
        elif ("education" in line_lower or "academic" in line_lower or "degree" in line_lower) and len(line) < 30:
            current_section = "education"
            continue
        elif "project" in line_lower and len(line) < 30:
            current_section = "projects"
            continue
            
        if current_section == "skills":
            # Split items by comma or bullet
            items = re.split(r"[,•|]+", line)
            for item in items:
                clean = item.strip()
                if clean and len(clean) < 40:
                    skills_list.append(clean)
        elif current_section == "experience":
            if len(experience_list) < 4 and len(line) > 10:
                experience_list.append({"role": "Professional Role", "description": line})
        elif current_section == "education":
            if len(education_list) < 3 and len(line) > 10:
                education_list.append({"degree": "Academic Degree", "school": line})
                
    sections["skills"] = skills_list
    sections["experience"] = experience_list
    sections["education"] = education_list
    sections["projects"] = []
    
    return sections

# REGISTER CELERY TASKS (IF CELERY ENVIRONMENT ACTIVE)
if celery_app:
    @celery_app.task(name="parse_resume_task")
    def parse_resume_task(resume_id: int, file_bytes: bytes, file_name: str):
        import asyncio
        loop = asyncio.get_event_loop()
        return loop.run_until_complete(process_resume_parsing(resume_id, file_bytes, file_name))
        
