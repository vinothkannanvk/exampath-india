"""Normalized data model. Everything the collector produces is PENDING until a human verifies it."""
from __future__ import annotations

import hashlib
import re
from dataclasses import asdict, dataclass, field
from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))


def now_iso() -> str:
    return datetime.now(IST).isoformat(timespec="seconds")


def normalize_url(url: str) -> str:
    u = url.strip().split("#")[0]
    return re.sub(r"/+$", "", u.lower())


def normalize_title(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", title.lower()).strip()


def make_id(authority_id: str, url: str) -> str:
    return hashlib.sha256(f"{authority_id}|{normalize_url(url)}".encode()).hexdigest()[:16]


def title_key(authority_id: str, title: str) -> str:
    return hashlib.sha256(f"{authority_id}|{normalize_title(title)}".encode()).hexdigest()[:16]


@dataclass
class Notice:
    """A candidate notification found on an official source. NOT published information."""

    id: str
    authority_id: str
    title: str
    url: str
    source_page: str  # the official page where the link was found
    discovered_at: str
    is_pdf: bool = False
    status: str = "pending"  # pending | verified | rejected  (only a human changes this)
    flags: list[str] = field(default_factory=list)  # uncertain / conflicting fields
    extracted: dict = field(default_factory=dict)  # filled in Step 2 (PDF text -> candidates)

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class SourceResult:
    """Outcome of checking one source — kept as retrieval history."""

    source_id: str
    checked_at: str
    outcome: str  # ok | needs_configuration | manual_review | error
    detail: str = ""
    found: int = 0
    new: int = 0

    def to_dict(self) -> dict:
        return asdict(self)
