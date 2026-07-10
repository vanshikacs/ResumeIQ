"""
NLP helpers used by ResumeIQ AI.

Provides:
    - clean_text()      : remove noise (extra spaces, non-printables)
    - tokenize()        : NLTK word tokens
    - remove_stopwords()
    - lemmatize()       : NLTK WordNet lemmatizer
    - extract_keywords(): frequency-based keyword extraction

NLTK datasets are downloaded on first use (idempotent).
"""

from __future__ import annotations

import importlib
import re
from collections import Counter
from typing import List

_NLTK_READY = False
_NLTK_MODULE = None


def _get_nltk():
    global _NLTK_MODULE
    if _NLTK_MODULE is not None:
        return _NLTK_MODULE
    try:
        _NLTK_MODULE = importlib.import_module("nltk")
    except Exception:
        _NLTK_MODULE = None
    return _NLTK_MODULE


def _ensure_nltk() -> None:
    global _NLTK_READY
    if _NLTK_READY:
        return
    nltk = _get_nltk()
    if nltk is None:
        _NLTK_READY = True
        return
    for pkg in ["punkt", "punkt_tab", "stopwords", "wordnet", "omw-1.4"]:
        try:
            nltk.download(pkg, quiet=True)
        except Exception:  # noqa: BLE001
            pass
    _NLTK_READY = True


def clean_text(text: str) -> str:
    """Strip non-printable chars and collapse whitespace."""
    if not text:
        return ""
    text = re.sub(r"[^\x20-\x7E\n]", " ", text)      # keep printable ASCII + newlines
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def tokenize(text: str) -> List[str]:
    _ensure_nltk()
    nltk = _get_nltk()
    if nltk is None:
        return re.findall(r"[a-zA-Z0-9\+\#\.]+", text.lower())
    try:
        from nltk.tokenize import word_tokenize
        return word_tokenize(text.lower())
    except LookupError:
        # Fallback: simple whitespace split
        return re.findall(r"[a-zA-Z0-9\+\#\.]+", text.lower())


def remove_stopwords(tokens: List[str]) -> List[str]:
    _ensure_nltk()
    nltk = _get_nltk()
    if nltk is None:
        fallback = {
            "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
            "has", "he", "in", "is", "it", "its", "of", "on", "or", "that",
            "the", "to", "was", "were", "will", "with", "this", "these", "those",
        }
        return [t for t in tokens if t not in fallback and len(t) > 1]
    try:
        from nltk.corpus import stopwords
        sw = set(stopwords.words("english"))
    except LookupError:
        sw = set()
    return [t for t in tokens if t not in sw and len(t) > 1]


def lemmatize(tokens: List[str]) -> List[str]:
    _ensure_nltk()
    nltk = _get_nltk()
    if nltk is None:
        return tokens
    try:
        from nltk.stem import WordNetLemmatizer
        lem = WordNetLemmatizer()
        return [lem.lemmatize(t) for t in tokens]
    except LookupError:
        return tokens


def extract_keywords(text: str, top_k: int = 15) -> List[str]:
    """Return the top-k most frequent lemmatized non-stopword tokens."""
    tokens = tokenize(clean_text(text))
    tokens = remove_stopwords(tokens)
    tokens = lemmatize(tokens)
    tokens = [t for t in tokens if t.isalpha() and len(t) > 2]
    counts = Counter(tokens)
    return [word for word, _ in counts.most_common(top_k)]
