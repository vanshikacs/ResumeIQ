# ResumeIQ AI

**AI + Machine Learning Resume Analyzer** — a college final-year project that separates
**Machine Learning** (Scikit-learn) from **Artificial Intelligence** (Google Gemini 2.5 Flash)
so it is instantly clear where each output comes from.

Upload a PDF resume → get an ATS score, quality label, predicted job role, extracted skills,
missing-skill gaps, AI review, cover letter, interview questions, learning roadmap and a
downloadable PDF report.

---

## Architecture

```
┌────────────┐   PDF   ┌──────────────┐   text   ┌──────────────┐
│  Frontend  │────────▶│   FastAPI     │─────────▶│    NLP        │  PyMuPDF · pdfplumber · NLTK
│  React +   │         │   Backend     │          │   Extractor   │
│  Tailwind  │◀────────│               │◀─────────│               │
└────────────┘  JSON   └───┬──────┬────┘   text   └──────────────┘
                           │      │
                           ▼      ▼
                     ┌────────┐  ┌──────────────┐
                     │  ML    │  │  Gemini AI    │
                     │ Models │  │  (Reviewer)   │
                     └────────┘  └──────────────┘
                          │           │
                          ▼           ▼
                    ┌─────────────────────┐
                    │      SQLite DB       │
                    └─────────────────────┘
```

## Folder Structure

```
backend/
├── server.py                # FastAPI entry point
├── train_models.py          # Convenience training script
├── database.py              # SQLite persistence
├── ml/
│   ├── skills_data.py       # Skill dictionary + role → skills map
│   ├── dataset_generator.py # Generates 2000 synthetic resumes
│   ├── train_models.py      # Trains all three ML models
│   └── predictor.py         # Loads models & runs predictions
├── nlp/
│   ├── pdf_extractor.py     # PyMuPDF + pdfplumber
│   └── text_processor.py    # NLTK cleaning / tokenising / lemmatising
├── ai/
│   └── gemini_service.py    # google-genai SDK wrapper
├── reports/
│   └── pdf_report.py        # WeasyPrint PDF generator
├── dataset/                 # CSV dataset (auto-generated)
├── trained_models/          # joblib pickles (auto-generated)
├── db_data/                 # SQLite file (auto-generated)
├── requirements.txt
└── .env                     # GEMINI_API_KEY lives here

frontend/
├── src/
│   ├── App.js
│   ├── index.css            # Dark-mode theme + fonts
│   ├── api/client.js
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── ATSGauge.jsx
│   │   ├── SkillCharts.jsx
│   │   └── UploadZone.jsx
│   └── pages/
│       ├── Landing.jsx
│       ├── Upload.jsx
│       ├── Dashboard.jsx
│       ├── History.jsx
│       └── About.jsx
├── public/index.html
└── package.json
```

## Machine Learning Pipeline

| Model | Algorithm | Target | Metric |
|-------|-----------|--------|--------|
| ATS Score | RandomForestRegressor | 0–100 score | R² 0.94 · MAE < 4 |
| Quality Classifier | RandomForestClassifier | Excellent / Good / Average / Needs Improvement | 85 % accuracy |
| Job Role Classifier | LogisticRegression | 10 job roles | 100 % on synthetic test |
| Similarity | TF-IDF + cosine | Ranking percentile | — |

## AI Pipeline

Google Gemini 2.5 Flash (via `google-genai` SDK) produces qualitative output only:
- Executive summary
- Strengths & weaknesses review
- Grammar suggestions
- Rewritten resume snippets
- Career advice tailored to predicted role
- Interview questions (technical + behavioural)
- Cover letter draft
- 30 / 90 / 180-day learning roadmap

## Dataset

2000 synthetic resumes are generated in `dataset/resumes.csv` (auto-created on first run).
Each sample includes resume text, injected skills, target role, ATS score and quality label.

## Database

Plain **SQLite** (single file at `backend/db_data/resumeiq.sqlite`) — one table for
resumes. No MongoDB, no Docker, no cloud services.

## Run locally in VS Code

**Backend**
```bash
cd backend
python -m venv venv && source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
python train_models.py          # trains once (models are cached)
uvicorn server:app --reload --port 8001
```

**Frontend**
```bash
cd frontend
yarn install
yarn start        # opens http://localhost:3000
```

Put your Gemini API key in `backend/.env`:
```
GEMINI_API_KEY="AIza..."
GEMINI_MODEL="gemini-2.5-flash"
```
(Get a free key at https://aistudio.google.com/app/apikey)

## Report

Every analysis can be downloaded as a professional PDF from the dashboard
(`GET /api/report/{id}`) — rendered with WeasyPrint.

## No Proprietary Dependencies

- ML: Scikit-learn (open source)
- AI: Google `google-genai` SDK (official)
- No Emergent SDK, no AWS, no Kubernetes, no Docker, no Redis, no Celery.
