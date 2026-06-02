# Resume.AI: Enterprise AI Resume Analyzer & Job Matcher

Resume.AI is a complete, production-ready, enterprise-grade AI SaaS application that combines advanced NLP, hybrid RAG architecture, a live Canva-like resume editor, an AI resume optimizer, a multi-dimensional ATS analyzer, and a ChatGPT-style RAG assistant with streaming memory and dynamic intent routing.

---

## 🚀 Key Features

1. **Enterprise AI Orchestrator**: Intellectually routes incoming requests (Resume generation, optimization, general career query, cover letter making) and validates LLM parameters.
2. **Realistic ATS Grading Engine**: Mathematically checks TF-IDF cosine similarity, Flesch reading index complexity, active spaCy power verb densities, and layout structure checks.
3. **Canva-Quality Live Resume Editor**: Supports reordering, spacing tweaks, inline edits, and standard A4 printing styling matching system PDF parameters.
4. **Real-time SSE Streaming Career Coach**: Intercepts Server-Sent Events (SSE) typewriter feeds, with click-to-copy suggested prompt guides, and abort controllers to stop generation.
5. **Zero-Configuration Fallbacks**: Dynamically fallbacks to local models (spaCy + SentenceTransformers) or rule-based generators if OpenAI API keys are absent, guaranteeing high availability.

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 15, React 18, Framer Motion, Tailwind CSS, Lucide React, Recharts, TypeScript.
- **Backend**: FastAPI, SQLAlchemy Async, PostgreSQL, Redis, spaCy NLP, FAISS Vector Index, Scikit-Learn.
- **Infrastructure**: Docker, Docker Compose.

---

## 📦 Getting Started

### 🐳 Quick Start with Docker Compose (Recommended)

1. Ensure Docker Desktop is installed and running.
2. At the root of the repository, execute:
   ```bash
   docker-compose up --build
   ```
3. Once completed:
   - Access the Premium User Portal: **`http://localhost:3000`**
   - Access the Backend Web Gateway API: **`http://localhost:8000`**
   - Access API interactive docs (Swagger UI): **`http://localhost:8000/docs`**

---

### 💻 Running Locally

#### 🐍 Backend Setup

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Pre-download spaCy models:
   ```bash
   python -m spacy download en_core_web_sm
   ```
5. Startup the local server:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```

#### ⚛️ Frontend Setup

1. Navigate to the `frontend/` directory:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Startup Next.js in development mode:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to **`http://localhost:3000`**.

---

## ⚙️ Environment Variables Checklist

Ensure these parameters are specified in your system or docker configuration:

| Variable | Description | Default Fallback |
| :--- | :--- | :--- |
| `DATABASE_URL` | Asyncpg PostgreSQL database URL | `sqlite+aiosqlite:///./ai_resume.db` |
| `REDIS_URL` | Redis caching connection address | In-memory python dict caching |
| `JWT_SECRET` | Secret key for JWT hashing signatures | Generated secure salt string |
| `OPENAI_API_KEY` | OpenAI API credentials | Local rules/SentenceTransformers fallbacks |
| `NEXT_PUBLIC_API_URL` | Frontend API Gateway URL | `http://localhost:8000` |

---

## 🧪 Verification & Testing

Verify that all algorithms and integrations compile successfully:

### 🐍 Running Pytest (Backend)
Navigate to `backend/` and run:
```bash
pytest
```

### ⚛️ Frontend Linting & Production Build (Frontend)
Navigate to `frontend/` and run:
```bash
npm run build
```

---

## 📂 System File Layout

```text
├── backend/
│   ├── app/
│   │   ├── core/         # Security guards and JWT utils
│   │   ├── db/           # SQLAlchemy database engines & models
│   │   ├── services/     # ATS engine, Orchestrator, FAISS RAG, SSE OpenAI
│   │   └── main.py       # FastAPI application gateway API routes
│   ├── tests/            # pytest suites
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── app/          # Pages (Dashboard, Editor, Recruiter, Admin, Settings, Contact...)
│   │   └── components/   # DashboardShell sidebar layouts
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## 🔒 Security & Roles

Logins automatically assign session roles based on email checks:
- **Admin**: Email containing `admin` (e.g. `admin@resumeai.io`) - Accesses `/admin` system control panels.
- **Recruiter**: Email containing `recruiter` (e.g. `recruiter@resumeai.io`) - Accesses `/recruiter` command center.
- **Candidate**: Default email accounts - Accesses dashboards, Live Editor, ATS Analyzer, and Career Assistant.
