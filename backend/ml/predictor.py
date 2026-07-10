"""
Loads the pre-trained ML models and exposes a single `predict()` function
that returns every metric the dashboard needs:

    {
        "ats_score":        int,
        "quality":          str,
        "job_role":         str,
        "confidence":       float,        # role prediction confidence 0..1
        "skills":           dict[str, list[str]],   # by category
        "flat_skills":      list[str],
        "missing_skills":   list[str],
        "skill_match_pct":  float,
        "similarity_score": float,        # 0..1 — mean cosine similarity vs corpus
        "rank_percentile":  float,        # 0..1 — where this resume ranks
        "top_role_probs":   list[{role, prob}],
    }

If the models are missing on disk, `predict()` triggers training automatically.
"""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any, Dict, List

import joblib
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

from .skills_data import ALL_SKILLS, ROLE_SKILLS, SKILL_CATEGORIES





MODELS_DIR = Path(__file__).resolve().parent.parent / "trained_models"

# Cached models loaded lazily
_STATE: Dict[str, Any] = {}


def _ensure_loaded() -> None:
    """Load the models from disk. Train them on the fly if missing."""
    if _STATE:
        return

    required = [
        "tfidf_vectorizer.pkl", "ats_regressor.pkl",
        "quality_classifier.pkl", "role_classifier.pkl",
        "dataset_tfidf.pkl",
    ]
    if not all((MODELS_DIR / n).exists() for n in required):
        # Import relative so it works from either `uvicorn server:app` or `uvicorn backend.server:app`
        from .train_models import train_all
        train_all()



    _STATE["vectorizer"] = joblib.load(MODELS_DIR / "tfidf_vectorizer.pkl")
    _STATE["ats"] = joblib.load(MODELS_DIR / "ats_regressor.pkl")
    _STATE["quality"] = joblib.load(MODELS_DIR / "quality_classifier.pkl")
    _STATE["role"] = joblib.load(MODELS_DIR / "role_classifier.pkl")
    _STATE["corpus"] = joblib.load(MODELS_DIR / "dataset_tfidf.pkl")


# ---------------------------------------------------------------
# Skill extraction — deterministic keyword/regex matching
# ---------------------------------------------------------------
def extract_skills(text: str) -> Dict[str, Any]:
    """Return skills grouped by category + a flat list."""
    lower = text.lower()

    found: Dict[str, List[str]] = {cat: [] for cat in SKILL_CATEGORIES}
    flat: List[str] = []

    for cat, skills in SKILL_CATEGORIES.items():
        for skill in skills:
            # word-boundary regex so 'r' doesn't match 'react' etc.
            pattern = r"(?<![a-zA-Z0-9])" + re.escape(skill) + r"(?![a-zA-Z0-9])"
            if re.search(pattern, lower):
                if skill not in found[cat]:
                    found[cat].append(skill)
                if skill not in flat:
                    flat.append(skill)

    # Also pick up role-only skills that don't live in SKILL_CATEGORIES
    other_skills = set(ALL_SKILLS) - {s for lst in SKILL_CATEGORIES.values() for s in lst}
    for skill in other_skills:
        pattern = r"(?<![a-zA-Z0-9])" + re.escape(skill) + r"(?![a-zA-Z0-9])"
        if re.search(pattern, lower) and skill not in flat:
            flat.append(skill)

    return {"by_category": found, "flat": flat}


def _count_structured_signals(text: str) -> int:
    """Count simple resume signals that usually correlate with stronger ATS matches."""
    signals = 0
    signals += len(re.findall(r"\b\d{1,2}%\b", text))
    signals += len(re.findall(r"\b\d+(?:\.\d+)?\s*(?:x|times|yrs?|years|months?)\b", text, re.I))
    signals += len(re.findall(r"\b(?:improved|reduced|increased|built|designed|led|deployed|implemented|optimized|automated)\b", text, re.I))
    signals += len(re.findall(r"\b(?:project|experience|education|skills|certifications?|summary|objective)\b", text, re.I))
    return signals


def _blend_ats_score(
    raw_model_score: float,
    skill_match_pct: float,
    text: str,
    role_confidence: float,
    similarity_score: float,
) -> int:
    """Blend model output with transparent resume quality signals."""
    length = len(text)
    length_factor = min(length / 2400.0, 1.0)
    structured_signals = _count_structured_signals(text)
    structure_factor = min(structured_signals / 10.0, 1.0)
    skill_factor = min(skill_match_pct / 100.0, 1.0)

    # The final score is anchored to readable resume features so it spreads
    # naturally across sparse, average, and strong resumes.
    score = (
        8.0
        + skill_factor * 52.0
        + structure_factor * 16.0
        + length_factor * 10.0
        + similarity_score * 8.0
        + role_confidence * 6.0
        + max(0.0, min(12.0, raw_model_score / 10.0))
    )
    return int(round(max(0.0, min(100.0, score))))


def _best_role_skill_match(found_flat: set[str]) -> tuple[str, float]:
    """Return the role with the highest skill coverage and its match percentage."""
    best_role = ""
    best_match = 0.0
    for role, required_skills in ROLE_SKILLS.items():
        required = set(required_skills)
        if not required:
            continue
        match_pct = len(required & found_flat) / len(required) * 100.0
        if match_pct > best_match:
            best_role = role
            best_match = match_pct
    return best_role, round(best_match, 1)


# ---------------------------------------------------------------
# Main prediction pipeline
# ---------------------------------------------------------------
def predict(resume_text: str) -> Dict[str, Any]:
    _ensure_loaded()

    text = resume_text or ""
    vec = _STATE["vectorizer"].transform([text])

    # --- ATS regression (clip to 0..100) ---
    ats_raw = float(_STATE["ats"].predict(vec)[0])

    # --- Quality classification ---
    quality = str(_STATE["quality"].predict(vec)[0])

    # --- Role classification with probabilities ---
    role_model = _STATE["role"]
    probs = role_model.predict_proba(vec)[0]
    classes = list(role_model.classes_)
    order = np.argsort(probs)[::-1]
    job_role = classes[order[0]]
    confidence = float(probs[order[0]])
    top_role_probs = [
        {"role": classes[i], "prob": float(probs[i])}
        for i in order[:5]
    ]

    # --- Skill extraction + matching ---
    skills = extract_skills(text)
    required = set(ROLE_SKILLS.get(job_role, []))
    found_flat = set(skills["flat"])
    matched = required & found_flat
    missing = sorted(required - found_flat)
    skill_match_pct = round(len(matched) / max(1, len(required)) * 100, 1)
    best_role, best_skill_match_pct = _best_role_skill_match(found_flat)

    # --- Similarity vs training corpus (TF-IDF + cosine) ---
    corpus_matrix = _STATE["corpus"]["matrix"]
    sims = cosine_similarity(vec, corpus_matrix)[0]
    similarity_score = float(sims.mean())
    # Percentile: what fraction of the corpus this resume beats on ATS-similarity
    # (higher = closer to top-scoring resumes)
    sorted_sims = np.sort(sims)
    rank_percentile = float(np.searchsorted(sorted_sims, sims.max()) / len(sorted_sims))

    ats_score = _blend_ats_score(
        raw_model_score=ats_raw,
        skill_match_pct=best_skill_match_pct or skill_match_pct,
        text=text,
        role_confidence=confidence,
        similarity_score=similarity_score,
    )

    return {
        "ats_score": ats_score,
        "quality": quality,
        "job_role": job_role,
        "confidence": round(confidence, 4),
        "skills": skills["by_category"],
        "flat_skills": skills["flat"],
        "missing_skills": missing,
        "skill_match_pct": skill_match_pct,
        "similarity_score": round(similarity_score, 4),
        "rank_percentile": round(rank_percentile, 4),
        "top_role_probs": top_role_probs,
    }
