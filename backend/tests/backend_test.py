"""
ResumeIQ AI backend regression tests.

Covers:
- Health check           GET /api/
- Roles list             GET /api/roles
- Full analyze pipeline  POST /api/analyze
- Validation             POST /api/analyze (non-PDF)
- History                GET /api/history
- Detail                 GET /api/resume/{id}
- Report PDF             GET /api/report/{id}
- Delete                 DELETE /api/resume/{id}
"""

from __future__ import annotations

import io
import os

import pytest
import requests

# Use public backend URL from frontend/.env for realistic testing.
# Fallback to local supervisor-managed backend only if REACT_APP_BACKEND_URL not set.
def _read_backend_url() -> str:
    """Read backend URL for tests.

    Primary: frontend/.env -> REACT_APP_BACKEND_URL
    Fallback: http://localhost:8001 (typical local dev)

    This makes the test suite runnable outside the Docker container
    layout used by the original project.
    """
    candidates = [
        # Docker /app/<frontend> layout
        "/app/frontend/.env",
        # Local repo layout
        os.path.join(os.path.dirname(__file__), "..", "..", "frontend", ".env"),
        # Another common location
        os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "env" , ".env"),
    ]

    for env_path in candidates:
        env_path = os.path.abspath(env_path)
        if os.path.exists(env_path):
            with open(env_path, "r", encoding="utf-8") as f:
                for line in f:
                    if line.startswith("REACT_APP_BACKEND_URL="):
                        return line.split("=", 1)[1].strip()

    # Local dev fallback
    return "http://localhost:8001"



BASE_URL = _read_backend_url().rstrip("/")
# Provide a stable sample PDF path.
# Prefer a checked-in sample in the repo; fall back to /tmp in CI/container.
REPO_SAMPLE_PDF = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "sample_resume.pdf")
)
SAMPLE_PDF = REPO_SAMPLE_PDF


# Shared state across tests
_state: dict = {}


@pytest.fixture(scope="session")
def api():
    s = requests.Session()
    return s


# ---------------- Basic endpoints ---------------- #

class TestHealth:
    def test_root(self, api):
        r = api.get(f"{BASE_URL}/api/", timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["app"] == "ResumeIQ AI"
        assert data["status"] == "ok"
        assert "modules" in data

    def test_roles(self, api):
        r = api.get(f"{BASE_URL}/api/roles", timeout=30)
        assert r.status_code == 200
        roles = r.json()
        assert isinstance(roles, list)
        assert len(roles) == 10
        assert "Data Scientist" in roles
        assert "ML Engineer" in roles


# ---------------- Analyze pipeline + persistence ---------------- #
# All persistence tests share state with TestAnalyze via `_state`, so they
# MUST run under the same xdist worker. Consolidating into one class so
# `--dist loadscope` keeps them together AND ensuring class-level order.

class TestAnalyzeFlow:
    def test_analyze_rejects_non_pdf(self, api):
        files = {"file": ("resume.txt", io.BytesIO(b"hello world hello world"), "text/plain")}
        r = api.post(f"{BASE_URL}/api/analyze", files=files, timeout=60)
        assert r.status_code == 400
        assert "PDF" in r.text or "pdf" in r.text

    def test_analyze_valid_pdf(self, api):
        assert os.path.exists(SAMPLE_PDF), "Sample PDF not found at /tmp/test_resume.pdf"
        with open(SAMPLE_PDF, "rb") as f:
            files = {"file": ("test_resume.pdf", f, "application/pdf")}
            r = api.post(f"{BASE_URL}/api/analyze", files=files, timeout=120)
        assert r.status_code == 200, r.text[:500]
        data = r.json()

        # Top-level
        assert "id" in data and isinstance(data["id"], str) and len(data["id"]) > 0
        assert "ml" in data
        assert "ai" in data
        assert data["filename"].endswith(".pdf")

        # ML block
        ml = data["ml"]
        assert isinstance(ml["ats_score"], (int, float))
        assert 0 <= ml["ats_score"] <= 100
        assert ml["quality"] in ("Excellent", "Good", "Average", "Poor")
        assert isinstance(ml["job_role"], str) and ml["job_role"]
        assert 0.0 <= float(ml["confidence"]) <= 1.0
        assert 0.0 <= float(ml["skill_match_pct"]) <= 100.0
        assert isinstance(ml["skills"], dict), "ml.skills should be grouped-by-category dict"
        assert isinstance(ml["missing_skills"], list)
        assert isinstance(ml["top_role_probs"], (list, dict))

        # AI block — Gemini may fail; graceful degradation allowed
        ai = data["ai"]
        assert isinstance(ai, dict)
        # required keys always present even on graceful degradation
        for k in [
            "summary", "review", "grammar_suggestions", "rewritten_snippets",
            "career_advice", "interview_questions", "cover_letter", "learning_roadmap",
        ]:
            assert k in ai, f"AI response missing '{k}'"

        # Save for later tests
        _state["resume_id"] = data["id"]
        _state["ai_error"] = ai.get("error")


# ---------------- History / Detail / Report / Delete ---------------- #

    def test_history_contains_created(self, api):
        assert "resume_id" in _state, "Analyze must run first"
        r = api.get(f"{BASE_URL}/api/history", timeout=30)
        assert r.status_code == 200
        history = r.json()
        assert isinstance(history, list)
        ids = [h["id"] for h in history]
        assert _state["resume_id"] in ids
        # verify item structure
        item = next(h for h in history if h["id"] == _state["resume_id"])
        for key in ["filename", "created_at", "ats_score", "quality", "job_role"]:
            assert key in item

    def test_resume_detail(self, api):
        rid = _state["resume_id"]
        r = api.get(f"{BASE_URL}/api/resume/{rid}", timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert data["id"] == rid
        assert "ml" in data and "ai" in data
        assert data["ml"]["ats_score"] is not None

    def test_resume_detail_404(self, api):
        r = api.get(f"{BASE_URL}/api/resume/nonexistent-id-xyz", timeout=30)
        assert r.status_code == 404

    def test_report_pdf(self, api):
        rid = _state["resume_id"]
        r = api.get(f"{BASE_URL}/api/report/{rid}", timeout=60)
        assert r.status_code == 200, r.text[:300]
        assert r.headers.get("content-type", "").startswith("application/pdf")
        # >5KB
        assert len(r.content) > 5 * 1024, f"PDF too small: {len(r.content)} bytes"
        assert r.content[:4] == b"%PDF"

    def test_delete_resume(self, api):
        rid = _state["resume_id"]
        r = api.delete(f"{BASE_URL}/api/resume/{rid}", timeout=30)
        assert r.status_code == 200
        assert r.json().get("deleted") is True

        # verify gone
        r2 = api.get(f"{BASE_URL}/api/resume/{rid}", timeout=30)
        assert r2.status_code == 404

    def test_delete_nonexistent(self, api):
        r = api.delete(f"{BASE_URL}/api/resume/does-not-exist-abc", timeout=30)
        assert r.status_code == 404
