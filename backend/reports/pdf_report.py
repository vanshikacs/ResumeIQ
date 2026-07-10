"""
Generates a PDF resume report without external PDF rendering dependencies.

The implementation uses a small pure-Python PDF writer so the backend works
in minimal environments where WeasyPrint or ReportLab are not installed.
"""

from __future__ import annotations

import math
from datetime import datetime
from textwrap import wrap
from typing import Any, Dict, Iterable, List, Sequence, Tuple

PAGE_WIDTH = 595.28
PAGE_HEIGHT = 841.89
MARGIN_X = 40
MARGIN_TOP = 44
MARGIN_BOTTOM = 40
BODY_SIZE = 11
BODY_LEADING = 14
HEADING_SIZE = 16
SUBHEADING_SIZE = 12
FONT_NAME = "F1"
FONT_BOLD = "F2"


def _gauge_color(score: int) -> str:
    if score >= 71:
        return "green"
    if score >= 41:
        return "amber"
    return "red"


def _clean_text(value: Any) -> str:
    text = "" if value is None else str(value)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    return text.encode("latin-1", "replace").decode("latin-1")


def _pdf_escape(text: str) -> str:
    return (
        _clean_text(text)
        .replace("\\", r"\\")
        .replace("(", r"\(")
        .replace(")", r"\)")
    )


def _wrap_paragraph(text: str, width: int) -> List[str]:
    paragraphs = text.split("\n")
    lines: List[str] = []
    for paragraph in paragraphs:
        stripped = paragraph.strip()
        if not stripped:
            lines.append("")
            continue
        lines.extend(wrap(stripped, width=width) or [""])
    return lines


def _bullet_lines(items: Iterable[str], width: int = 88) -> List[str]:
    lines: List[str] = []
    for item in items:
        text = _clean_text(item).strip()
        if not text:
            continue
        wrapped = wrap(text, width=width) or [""]
        for index, chunk in enumerate(wrapped):
            prefix = "- " if index == 0 else "  "
            lines.append(prefix + chunk)
    return lines or ["- None"]


def _section_lines(title: str, body_lines: Sequence[str]) -> List[Tuple[str, str, int]]:
    lines: List[Tuple[str, str, int]] = [("heading", title, 0)]
    for line in body_lines:
        lines.append(("body", line, 0))
    lines.append(("spacer", "", 0))
    return lines


def _build_text_layout(record: Dict[str, Any]) -> List[Tuple[str, str, int]]:
    ml = record["ml_result"]
    ai = record["ai_result"]

    score = int(ml["ats_score"])
    role = _clean_text(ml["job_role"])
    quality = _clean_text(ml["quality"])
    confidence = float(ml["confidence"]) * 100
    skill_match = float(ml["skill_match_pct"])

    skills_by_cat: Dict[str, List[str]] = ml.get("skills", {})
    missing = [str(item) for item in ml.get("missing_skills", [])]
    interview_qs = ai.get("interview_questions", [])
    strengths = [str(item) for item in ai.get("review", {}).get("strengths", [])]
    weaknesses = [str(item) for item in ai.get("review", {}).get("weaknesses", [])]
    advice = [str(item) for item in ai.get("career_advice", [])]
    roadmap = ai.get("learning_roadmap", [])
    summary = _clean_text(ai.get("summary", ""))

    lines: List[Tuple[str, str, int]] = []
    lines.append(("title", "Resume Report", 0))
    lines.append(("body", f"File: {_clean_text(record.get('filename', 'resume.pdf'))}", 0))
    lines.append(("body", f"Generated on: {datetime.now().strftime('%B %d, %Y')}", 0))
    lines.append(("spacer", "", 0))

    lines.append(("heading", "Snapshot", 0))
    snapshot = [
        f"ATS Score: {score}",
        f"Predicted Job Role: {role}",
        f"Resume Quality: {quality}",
        f"Role Confidence: {confidence:.1f}%",
        f"Skill Match: {skill_match:.1f}%",
        f"Score Band: {_gauge_color(score).title()}",
    ]
    for item in snapshot:
        lines.append(("body", item, 0))
    lines.append(("spacer", "", 0))

    lines.extend(_section_lines("Executive Summary", _wrap_paragraph(summary or "No summary available.", 92)))

    lines.append(("heading", "Extracted Skills", 0))
    if skills_by_cat:
        for category, items in skills_by_cat.items():
            if not items:
                continue
            lines.append(("subheading", _clean_text(category), 0))
            lines.extend(("body", line, 0) for line in _bullet_lines([str(item) for item in items], width=84))
    else:
        lines.append(("body", "No skills detected.", 0))
    lines.append(("spacer", "", 0))

    lines.extend(_section_lines("Missing / Recommended Skills", _bullet_lines(missing[:15], width=88)))
    lines.extend(_section_lines("Strengths", _bullet_lines(strengths, width=88)))
    lines.extend(_section_lines("Weaknesses to Address", _bullet_lines(weaknesses, width=88)))
    lines.extend(_section_lines("Career Advice", _bullet_lines(advice, width=88)))

    interview_lines: List[str] = []
    for question in interview_qs:
        topic = _clean_text(question.get("topic", "")).upper()
        text = _clean_text(question.get("question", ""))
        interview_lines.append(f"[{topic}] {text}".strip())
    lines.extend(_section_lines("Interview Questions", _bullet_lines(interview_lines, width=84)))

    roadmap_lines: List[str] = []
    for phase in roadmap:
        phase_name = _clean_text(phase.get("phase", ""))
        focus = _clean_text(phase.get("focus", ""))
        roadmap_lines.append(f"{phase_name} - {focus}".strip(" -"))
        resources = [str(item) for item in phase.get("resources", [])]
        roadmap_lines.extend(f"  * {_clean_text(item)}" for item in resources)
        roadmap_lines.append("")
    lines.extend(_section_lines("Learning Roadmap", roadmap_lines or ["No roadmap generated."]))

    appendix = [
        f"Resume filename: {_clean_text(record.get('filename', 'resume.pdf'))}",
        f"ATS score: {score}",
        f"Job role: {role}",
        f"Quality: {quality}",
        f"Confidence: {confidence:.4f}",
        f"Skill match: {skill_match:.1f}",
        f"Missing skills: {', '.join(missing[:15]) if missing else 'None'}",
        f"Strength count: {len(strengths)}",
        f"Weakness count: {len(weaknesses)}",
        f"Advice count: {len(advice)}",
        f"Interview question count: {len(interview_qs)}",
        f"Roadmap phases: {len(roadmap)}",
    ]
    lines.extend(_section_lines("Appendix", appendix))
    lines.append(("body", "ATS score and role were predicted using Scikit-learn ML models.", 0))
    lines.append(("body", "Qualitative insights were generated by Google Gemini 2.5 Flash when available.", 0))

    return lines


def _paginate(lines: Sequence[Tuple[str, str, int]]) -> List[List[Tuple[str, str, int]]]:
    pages: List[List[Tuple[str, str, int]]] = []
    current: List[Tuple[str, str, int]] = []
    remaining = PAGE_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM

    def height_for(kind: str, text: str) -> float:
        if kind == "title":
            return HEADING_SIZE + 8
        if kind == "heading":
            return SUBHEADING_SIZE + 6
        if kind == "subheading":
            return BODY_SIZE + 3
        if kind == "spacer":
            return 8
        return BODY_LEADING

    for kind, text, indent in lines:
        line_height = height_for(kind, text)
        if current and remaining < line_height:
            pages.append(current)
            current = []
            remaining = PAGE_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM
        current.append((kind, text, indent))
        remaining -= line_height

    if current:
        pages.append(current)

    return pages or [[("title", "Resume Report", 0)]]


def _make_content_stream(page_lines: Sequence[Tuple[str, str, int]], page_number: int, page_count: int) -> str:
    y = PAGE_HEIGHT - MARGIN_TOP
    commands = ["BT"]
    for kind, text, indent in page_lines:
        if kind == "spacer":
            y -= 8
            continue

        if kind == "title":
            font = FONT_BOLD
            size = HEADING_SIZE
            y -= 6
        elif kind == "heading":
            font = FONT_BOLD
            size = SUBHEADING_SIZE
            y -= 4
        elif kind == "subheading":
            font = FONT_BOLD
            size = BODY_SIZE
        else:
            font = FONT_NAME
            size = BODY_SIZE

        safe_text = _pdf_escape(text)
        x = MARGIN_X + indent
        commands.append(f"/{font} {size} Tf")
        commands.append(f"1 0 0 1 {x:.2f} {y:.2f} Tm")
        commands.append(f"({safe_text}) Tj")

        if kind == "title":
            y -= 22
        elif kind == "heading":
            y -= 18
        elif kind == "subheading":
            y -= 14
        else:
            y -= BODY_LEADING

    footer = f"Page {page_number} of {page_count}"
    commands.append(f"/{FONT_NAME} 8 Tf")
    commands.append(f"1 0 0 1 {PAGE_WIDTH - 120:.2f} 24.00 Tm")
    commands.append(f"({_pdf_escape(footer)}) Tj")
    commands.append("ET")
    return "\n".join(commands)


def _build_pdf(pages: Sequence[Sequence[Tuple[str, str, int]]]) -> bytes:
    objects: List[bytes] = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    ]
    font_regular_id = 3
    font_bold_id = 4

    page_object_ids: List[int] = []
    content_object_ids: List[int] = []
    for index, page_lines in enumerate(pages, start=1):
        content = _make_content_stream(page_lines, index, len(pages))
        objects.append(f"<< /Length {len(content.encode('latin-1'))} >>\nstream\n{content}\nendstream".encode("latin-1"))
        content_object_ids.append(len(objects))
        objects.append(
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {PAGE_WIDTH:.2f} {PAGE_HEIGHT:.2f}] "
            f"/Resources << /Font << /F1 {font_regular_id} 0 R /F2 {font_bold_id} 0 R >> >> "
            f"/Contents {content_object_ids[-1]} 0 R >>".encode("latin-1")
        )
        page_object_ids.append(len(objects))

    kids = " ".join(f"{page_id} 0 R" for page_id in page_object_ids)
    objects[1] = f"<< /Type /Pages /Kids [ {kids} ] /Count {len(page_object_ids)} >>".encode("latin-1")

    output = bytearray()
    output.extend(b"%PDF-1.4\n")
    offsets = [0]
    for obj_number, obj in enumerate(objects, start=1):
        offsets.append(len(output))
        output.extend(f"{obj_number} 0 obj\n".encode("latin-1"))
        output.extend(obj)
        output.extend(b"\nendobj\n")

    xref_start = len(output)
    output.extend(f"xref\n0 {len(objects) + 1}\n".encode("latin-1"))
    output.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        output.extend(f"{offset:010d} 00000 n \n".encode("latin-1"))
    output.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_start}\n%%EOF\n".encode("latin-1")
    )
    return bytes(output)


def build_pdf_report(record: Dict[str, Any]) -> bytes:
    """Build a portable PDF report for a stored resume analysis."""
    lines = _build_text_layout(record)
    pages = _paginate(lines)
    return _build_pdf(pages)
