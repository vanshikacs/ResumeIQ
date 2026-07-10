"""
Extracts text from a PDF resume using two libraries as fallback:

    1) PyMuPDF (fitz) — fast and accurate
    2) pdfplumber      — used only if PyMuPDF returns empty text

Returns the extracted text as a single string.
"""

from __future__ import annotations

import io
import importlib
import re
import zlib


def _extract_with_fitz(pdf_bytes: bytes) -> str:
    try:
        fitz = importlib.import_module("fitz")
    except Exception:
        return ""

    text_parts: list[str] = []
    try:
        with fitz.open(stream=pdf_bytes, filetype="pdf") as doc:
            for page in doc:
                text_parts.append(page.get_text("text"))
    except Exception:
        return ""
    return "\n".join(text_parts).strip()


def _extract_with_pdfplumber(pdf_bytes: bytes) -> str:
    try:
        pdfplumber = importlib.import_module("pdfplumber")
    except Exception:
        return ""

    text_parts: list[str] = []
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                text_parts.append(page.extract_text() or "")
    except Exception:
        return ""
    return "\n".join(text_parts).strip()


def _unescape_pdf_text(text: str) -> str:
    text = text.replace(r"\\", "\\")
    text = text.replace(r"\(", "(")
    text = text.replace(r"\)", ")")
    return text


def _extract_from_streams(pdf_bytes: bytes) -> str:
    text_parts: list[str] = []
    for match in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", pdf_bytes, re.DOTALL):
        stream_data = match.group(1)
        header_start = max(0, match.start() - 200)
        header = pdf_bytes[header_start:match.start()]
        if b"/FlateDecode" in header:
            try:
                stream_data = zlib.decompress(stream_data)
            except Exception:
                continue

        try:
            decoded = stream_data.decode("latin-1", errors="ignore")
        except Exception:
            continue

        for literal in re.findall(r"\((?:\\.|[^\\)])*\)\s*Tj", decoded):
            text = literal.rsplit(" ", 1)[0][1:-1]
            text_parts.append(_unescape_pdf_text(text))

        for array in re.findall(r"\[(.*?)\]\s*TJ", decoded, re.DOTALL):
            for literal in re.findall(r"\((?:\\.|[^\\)])*\)", array):
                text_parts.append(_unescape_pdf_text(literal[1:-1]))

    return "\n".join(part for part in text_parts if part).strip()


def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    """Extract text from raw PDF bytes."""
    text = _extract_with_fitz(pdf_bytes)
    if len(text) >= 40:
        return text

    text = _extract_with_pdfplumber(pdf_bytes)
    if len(text) >= 40:
        return text

    return _extract_from_streams(pdf_bytes)
