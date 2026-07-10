"""
Trains the machine-learning models used by ResumeIQ AI.

Models produced (saved as joblib pickles under trained_models/):
    - tfidf_vectorizer.pkl     : shared TF-IDF vectorizer for text features
    - ats_regressor.pkl        : RandomForestRegressor predicting ATS score (0-100)
    - quality_classifier.pkl   : RandomForestClassifier predicting quality label
    - role_classifier.pkl      : LogisticRegression predicting job role
    - dataset_tfidf.pkl        : TF-IDF matrix of the training dataset
                                 (used for cosine-similarity ranking at inference)
    - metrics.json             : dict of evaluation metrics printed to console

Run:  python -m ml.train_models     (from /app/backend)
"""

import json
import os
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (accuracy_score, classification_report,
                             mean_absolute_error, r2_score)
from sklearn.model_selection import train_test_split

# Allow running as script or module
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from ml.dataset_generator import generate_dataset  # noqa: E402

DATASET_PATH = ROOT / "dataset" / "resumes.csv"
MODELS_DIR = ROOT / "trained_models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)


def _load_or_create_dataset() -> pd.DataFrame:
    """Load the CSV if it exists, otherwise generate a fresh one."""
    if DATASET_PATH.exists():
        print(f"[train] loading dataset from {DATASET_PATH}")
        return pd.read_csv(DATASET_PATH)
    print("[train] dataset missing — generating a new one (2000 samples)")
    return generate_dataset(2000, out_path=str(DATASET_PATH))


def train_all() -> dict:
    df = _load_or_create_dataset()
    X_text = df["resume_text"].astype(str).values
    y_score = df["ats_score"].astype(int).values
    y_quality = df["quality"].astype(str).values
    y_role = df["job_role"].astype(str).values

    # ---- Shared TF-IDF vectorizer ----
    print("[train] fitting TF-IDF vectorizer …")
    vectorizer = TfidfVectorizer(
        max_features=3000,
        ngram_range=(1, 2),
        stop_words="english",
        min_df=2,
    )
    X = vectorizer.fit_transform(X_text)

    # ---- Train / test split (same indices for every target) ----
    idx = np.arange(len(df))
    idx_train, idx_test = train_test_split(idx, test_size=0.2, random_state=42)
    X_train, X_test = X[idx_train], X[idx_test]

    metrics: dict = {}

    # ---- 1) ATS score regressor ----
    print("[train] training ATS score regressor …")
    ats_model = RandomForestRegressor(n_estimators=200, random_state=42, n_jobs=-1)
    ats_model.fit(X_train, y_score[idx_train])
    preds = ats_model.predict(X_test)
    metrics["ats_regressor"] = {
        "mae": float(mean_absolute_error(y_score[idx_test], preds)),
        "r2": float(r2_score(y_score[idx_test], preds)),
    }
    print("  MAE:", metrics["ats_regressor"]["mae"],
          " R2:", metrics["ats_regressor"]["r2"])

    # ---- 2) Quality classifier ----
    print("[train] training quality classifier …")
    q_model = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
    q_model.fit(X_train, y_quality[idx_train])
    q_preds = q_model.predict(X_test)
    metrics["quality_classifier"] = {
        "accuracy": float(accuracy_score(y_quality[idx_test], q_preds)),
        "report": classification_report(y_quality[idx_test], q_preds, output_dict=True),
    }
    print("  Accuracy:", metrics["quality_classifier"]["accuracy"])

    # ---- 3) Role classifier ----
    print("[train] training job-role classifier …")
    r_model = LogisticRegression(max_iter=2000, n_jobs=-1)
    r_model.fit(X_train, y_role[idx_train])
    r_preds = r_model.predict(X_test)
    metrics["role_classifier"] = {
        "accuracy": float(accuracy_score(y_role[idx_test], r_preds)),
        "report": classification_report(y_role[idx_test], r_preds, output_dict=True),
    }
    print("  Accuracy:", metrics["role_classifier"]["accuracy"])

    # ---- Save everything ----
    print("[train] saving models to", MODELS_DIR)
    joblib.dump(vectorizer, MODELS_DIR / "tfidf_vectorizer.pkl")
    joblib.dump(ats_model, MODELS_DIR / "ats_regressor.pkl")
    joblib.dump(q_model, MODELS_DIR / "quality_classifier.pkl")
    joblib.dump(r_model, MODELS_DIR / "role_classifier.pkl")
    joblib.dump({"matrix": X, "labels": y_role}, MODELS_DIR / "dataset_tfidf.pkl")

    with open(MODELS_DIR / "metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("[train] ✅ training complete.")
    return metrics


if __name__ == "__main__":
    train_all()
