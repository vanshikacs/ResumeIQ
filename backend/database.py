"""
SQLite persistence layer for ResumeIQ AI.

Only two tables:
    - resumes    : one row per uploaded/analysed resume
    - reports    : cached PDF report metadata (path on disk)

We deliberately use plain sqlite3 (no ORM) — this keeps the college-project
codebase easy to read and matches the "simple + beginner-friendly" brief.
"""

from __future__ import annotations

import json
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

DB_PATH = Path(__file__).resolve().parent / "db_data" / "resumeiq.sqlite"
DB_PATH.parent.mkdir(parents=True, exist_ok=True)


def _connect() -> sqlite3.Connection:
    """Return a new connection with row-factory set to dict-style access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create tables if they don't already exist."""
    with _connect() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS resumes (
                id             TEXT PRIMARY KEY,
                filename       TEXT NOT NULL,
                created_at     TEXT NOT NULL,
                resume_text    TEXT NOT NULL,
                ats_score      INTEGER NOT NULL,
                quality        TEXT NOT NULL,
                job_role       TEXT NOT NULL,
                confidence     REAL NOT NULL,
                skill_match    REAL NOT NULL,
                ml_result_json TEXT NOT NULL,
                ai_result_json TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_resumes_created
                ON resumes(created_at DESC);
        """)
        conn.commit()


def save_resume(
    filename: str,
    resume_text: str,
    ml_result: Dict[str, Any],
    ai_result: Dict[str, Any],
) -> str:
    """Persist a new resume analysis; returns its UUID."""
    resume_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    with _connect() as conn:
        conn.execute(
            """
            INSERT INTO resumes
              (id, filename, created_at, resume_text,
               ats_score, quality, job_role, confidence, skill_match,
               ml_result_json, ai_result_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                resume_id, filename, created_at, resume_text,
                int(ml_result["ats_score"]),
                str(ml_result["quality"]),
                str(ml_result["job_role"]),
                float(ml_result["confidence"]),
                float(ml_result["skill_match_pct"]),
                json.dumps(ml_result),
                json.dumps(ai_result),
            ),
        )
        conn.commit()
    return resume_id


def get_resume(resume_id: str) -> Optional[Dict[str, Any]]:
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM resumes WHERE id = ?", (resume_id,)
        ).fetchone()
    if not row:
        return None
    return _row_to_dict(row)


def list_resumes(limit: int = 100) -> List[Dict[str, Any]]:
    with _connect() as conn:
        rows = conn.execute(
            """
            SELECT id, filename, created_at, ats_score, quality,
                   job_role, confidence, skill_match
            FROM resumes
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return [dict(r) for r in rows]


def delete_resume(resume_id: str) -> bool:
    with _connect() as conn:
        cur = conn.execute("DELETE FROM resumes WHERE id = ?", (resume_id,))
        conn.commit()
        return cur.rowcount > 0


def _row_to_dict(row: sqlite3.Row) -> Dict[str, Any]:
    d = dict(row)
    d["ml_result"] = json.loads(d.pop("ml_result_json"))
    d["ai_result"] = json.loads(d.pop("ai_result_json"))
    return d
