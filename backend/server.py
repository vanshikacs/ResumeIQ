"""
ResumeIQ AI — FastAPI backend entry point.

Routes (all mounted under /api):

    GET  /api/                      → health check
    GET  /api/roles                 → list of supported job roles
    POST /api/analyze               → upload a PDF resume → full analysis
    GET  /api/history               → list of previously analysed resumes
    GET  /api/resume/{id}           → detailed record by id
    DELETE /api/resume/{id}         → delete a record
    GET  /api/report/{id}           → download the PDF report
"""

from __future__ import annotations

import logging
import os
from pathlib import Path
from typing import List

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel
from starlette.middleware.cors import CORSMiddleware

# --- Load env before importing anything that reads it ---
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# ---- Local modules ----
# When running `uvicorn server:app` from inside `backend/`, the `backend` package
# may not be importable as a top-level module. Use relative imports so the
# app works both for `uvicorn backend.server:app` and `cd backend && uvicorn server:app`.
from ai.gemini_service import generate_full_insights  # noqa: E402
from database import (  # noqa: E402
    delete_resume,
    get_resume,
    init_db,
    list_resumes,
    save_resume,
)
from ml.predictor import predict  # noqa: E402
from ml.skills_data import JOB_ROLES  # noqa: E402
from nlp.pdf_extractor import extract_text_from_pdf_bytes  # noqa: E402
from nlp.text_processor import clean_text  # noqa: E402
from reports.pdf_report import build_pdf_report  # noqa: E402




# --- Setup ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("resumeiq")

app = FastAPI(title="ResumeIQ AI")
api = APIRouter(prefix="/api")

# Initialise DB once at startup
init_db()


# ---------- schemas ----------
class HistoryItem(BaseModel):
    id: str
    filename: str
    created_at: str
    ats_score: int
    quality: str
    job_role: str
    confidence: float
    skill_match: float


# ---------- routes ----------
@api.get("/")
async def root() -> dict:
    """Simple health check."""
    return {
        "app": "ResumeIQ AI",
        "status": "ok",
        "modules": {
            "ml": "scikit-learn",
            "ai": os.environ.get("GEMINI_MODEL", "gemini-2.5-flash"),
            "nlp": "PyMuPDF + pdfplumber + NLTK",
        },
    }


@api.get("/roles", response_model=List[str])
async def list_roles() -> list[str]:
    """Return the supported job-role classes."""
    return JOB_ROLES


@api.post("/analyze")
async def analyze_resume(file: UploadFile = File(...)) -> dict:
    """Full pipeline: PDF → text → ML → AI → persist → return."""
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Please upload a PDF file")

    pdf_bytes = await file.read()
    if len(pdf_bytes) < 100:
        raise HTTPException(400, "Uploaded PDF is empty or corrupted")

    # 1) NLP — extract + clean text
    raw_text = extract_text_from_pdf_bytes(pdf_bytes)
    text = clean_text(raw_text)
    if len(text) < 50:
        raise HTTPException(
            400,
            "Could not extract enough text from the PDF. "
            "Please ensure the resume is a text-based PDF (not scanned images).",
        )

    # 2) ML — predict ATS score / quality / role / skills
    ml_result = predict(text)

    # 3) AI — qualitative insights via Gemini
    try:
        ai_result = generate_full_insights(
            resume_text=text,
            predicted_role=ml_result["job_role"],
            ats_score=ml_result["ats_score"],
            quality=ml_result["quality"],
            missing_skills=ml_result["missing_skills"],
        )
    except Exception as e:
        logger.exception("Gemini failed: %s", e)
        ai_result = {
            "error": f"AI insights unavailable: {e}",
            "summary": "AI insights could not be generated. Please verify GEMINI_API_KEY.",
            "review": {"strengths": [], "weaknesses": []},
            "grammar_suggestions": [],
            "rewritten_snippets": [],
            "career_advice": [],
            "interview_questions": [],
            "cover_letter": "",
            "learning_roadmap": [],
        }

    # 4) Persist
    resume_id = save_resume(
        filename=file.filename,
        resume_text=text,
        ml_result=ml_result,
        ai_result=ai_result,
    )

    return {"id": resume_id, "ml": ml_result, "ai": ai_result, "filename": file.filename}


@api.get("/history", response_model=List[HistoryItem])
async def history() -> list[dict]:
    return list_resumes(limit=200)


@api.get("/resume/{resume_id}")
async def resume_detail(resume_id: str) -> dict:
    rec = get_resume(resume_id)
    if not rec:
        raise HTTPException(404, "Resume not found")
    return {
        "id": rec["id"],
        "filename": rec["filename"],
        "created_at": rec["created_at"],
        "ml": rec["ml_result"],
        "ai": rec["ai_result"],
    }


@api.delete("/resume/{resume_id}")
async def resume_delete(resume_id: str) -> dict:
    if not delete_resume(resume_id):
        raise HTTPException(404, "Resume not found")
    return {"deleted": True}


@api.get("/report/{resume_id}")
async def download_report(resume_id: str) -> Response:
    rec = get_resume(resume_id)
    if not rec:
        raise HTTPException(404, "Resume not found")
    pdf_bytes = build_pdf_report(rec)
    filename = f"resumeiq-report-{resume_id[:8]}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ---------- app wiring ----------
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
