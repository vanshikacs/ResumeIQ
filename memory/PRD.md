# ResumeIQ — Product Requirements Document

## Original Problem Statement
Build a COMPLETE end-to-end AI + Machine Learning Resume Analyzer for college
final-year project. The system must clearly demonstrate BOTH Machine Learning
(Scikit-learn) and Artificial Intelligence (Gemini) as separate modules.
Must run locally in VS Code with SQLite + Vite + separate `train_models.py`.
No proprietary dependencies (no Emergent SDK).

## User Personas
1. **College Student / Judge** — evaluates the project for a hackathon or
   final-year submission. Needs to instantly see which output is ML and which
   is AI.
2. **Job Seeker** — uploads a resume, wants an honest ATS score, resume review,
   and actionable career advice.

## Core Requirements (static)
- PDF resume upload
- ML: ATS score, quality label, job role prediction, skill extraction,
  skill match %, similarity/ranking (Scikit-learn)
- AI: Gemini 2.5 Flash for summary, review, grammar, rewrites, career advice,
  interview questions, cover letter, roadmap (Google `google-genai` SDK)
- NLP: PyMuPDF + pdfplumber + NLTK
- Downloadable PDF report (WeasyPrint)
- SQLite persistence
- Pages: Landing, Upload, Dashboard, History, About

## Architecture
- **Backend**: FastAPI (Python) · SQLite · Scikit-learn · google-genai · WeasyPrint
- **Frontend**: React · Tailwind · Framer Motion · Recharts · Lucide
- **Dataset**: 2,000 synthetic resumes generated in-project
- **Models**: RandomForestRegressor (ATS), RandomForestClassifier (Quality),
  LogisticRegression (Role) — trained via `python train_models.py`

## What's Been Implemented (2026-02-07)
- Complete backend at `/app/backend/` with modular `ml/`, `nlp/`, `ai/`, `reports/`
- Dataset generator (2000 samples) + trainer (R²=0.94 · MAE≈3.6 · Role acc=100%)
- Full ML predictor with skill extraction, missing-skills, similarity ranking
- Gemini 2.5 Flash integration via official Google SDK (no proprietary deps)
- WeasyPrint PDF report with charts, gauges, skill chips, AI insights
- SQLite database (resumes table) with save/list/get/delete
- Complete React frontend with 5 pages, dark theme, ML=cyan / AI=purple
  visual separation, animated ATS gauge, radar chart, role probability chart
- End-to-end verified by testing subagent: **100% backend + 100% frontend pass**

## Prioritized Backlog
### P0 (Done)
- [x] PDF upload → text extraction
- [x] ML pipeline (ATS + quality + role + skills)
- [x] AI pipeline (Gemini 2.5 Flash — 8 sections)
- [x] Dashboard with all charts and metrics
- [x] History page with delete
- [x] Downloadable PDF report
- [x] About page (pipeline explanation)

### P1 (Deferred)
- [ ] Silence Recharts width/height console warnings (cosmetic)
- [ ] Wrap `predict()` in `run_in_executor` for high-concurrency scenarios
- [ ] Swap `sqlite3` for `aiosqlite` if usage grows
- [ ] Add authentication (if the user wants private history per user)

### P2 (Future)
- [ ] Batch upload / multi-resume comparison
- [ ] Job-description matching (paste JD → per-role skill gap)
- [ ] LinkedIn PDF import
- [ ] Multi-language support (spaCy models)
