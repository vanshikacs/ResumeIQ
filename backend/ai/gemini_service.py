"""
Gemini AI Service for ResumeIQ
Uses the official google-genai SDK.
"""

from __future__ import annotations

import json
import importlib
import os
from typing import Any, Dict

MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

SYSTEM_INSTRUCTION = """
You are ResumeIQ AI.

You are an expert ATS reviewer, career coach, and resume reviewer.

Provide concise, practical, and encouraging feedback.

Never generate ATS scores.
Never generate percentages.
Those are produced by the ML model.

Always return VALID JSON only.
"""


def _get_client() -> Any:
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY not found. Create backend/.env"
        )

    # google-genai recently changed package import layouts across versions.
    # Try common import paths so the service works in more environments.
    candidates = [
        ("google.genai", "Client"),
        ("google.generativeai", "GenerativeModel"),
    ]

    last_exc: Exception | None = None
    for module_name, _ in candidates:
        try:
            mod = importlib.import_module(module_name)
            # google.genai exposes Client(api_key=...)
            if module_name == "google.genai":
                return mod.Client(api_key=api_key)
            # google.generativeai uses api_key + GenerativeModel
            if module_name == "google.generativeai":
                mod.configure(api_key=api_key)
                return mod
        except Exception as exc:
            last_exc = exc
            continue

    raise RuntimeError(
        "Gemini SDK import failed. Ensure google-genai/google-generativeai is installed correctly."
    ) from last_exc



def _generate_json(prompt: str) -> Dict[str, Any]:
    client = _get_client()
    types = importlib.import_module("google.genai.types")

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            temperature=0.6,
            response_mime_type="application/json",
        ),
    )

    text = (response.text or "").strip()

    if text.startswith("```"):
        text = text.replace("```json", "")
        text = text.replace("```", "")
        text = text.strip()

    try:
        return json.loads(text)
    except Exception:
        return {"raw": text}


def generate_full_insights(
    resume_text: str,
    predicted_role: str,
    ats_score: int,
    quality: str,
    missing_skills: list[str],
) -> Dict[str, Any]:

    prompt = f"""
You are analysing a resume.

Target Role:
{predicted_role}

ML ATS Score:
{ats_score}

Resume Quality:
{quality}

Missing Skills:
{", ".join(missing_skills) if missing_skills else "None"}

Resume:

{resume_text[:6000]}

Return ONLY valid JSON with EXACTLY this structure:

{{
    "summary": "",
    "review": {{
        "strengths": [],
        "weaknesses": []
    }},
    "grammar_suggestions": [],
    "rewritten_snippets": [
        {{
            "original": "",
            "improved": ""
        }}
    ],
    "career_advice": [],
    "interview_questions": [
        {{
            "question": "",
            "topic": ""
        }}
    ],
    "cover_letter": "",
    "learning_roadmap": [
        {{
            "phase": "",
            "focus": "",
            "resources": []
        }}
    ]
}}

Rules:

- 3-5 strengths
- 3-5 weaknesses
- 3 grammar suggestions
- 3 rewritten snippets
- 5 interview questions
- 4-6 career advice items
- Cover letter around 200 words
- 3 roadmap phases
- Never mention ATS score.
- Output JSON only.
"""

    return _generate_json(prompt)