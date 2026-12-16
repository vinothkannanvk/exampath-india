"""Source registry. Add a source = add one entry. Nothing here is assumed to be scrapable.

`listing_url` is the PAGE that lists notifications. It is left None until a person has opened the
site, found the page and confirmed it is allowed (robots.txt + terms). The monitor reports such
sources as `needs_configuration` instead of silently skipping or guessing URLs.
"""
from __future__ import annotations

import json
import os
from dataclasses import dataclass, replace
from pathlib import Path


@dataclass(frozen=True)
class Source:
    id: str
    authority_id: str  # matches src/data/authorities.ts
    name: str
    homepage: str  # official site (homepage only)
    adapter: str = "html_links"  # html_links | rss
    listing_url: str | None = None
    notes: str = ""


SOURCES: list[Source] = [
    Source("tnpsc", "tnpsc", "Tamil Nadu Public Service Commission", "https://www.tnpsc.gov.in",
           notes="robots.txt disallows the /Document/ PDFs (seen 2026-10-17). Needs manual listing-page review."),
    Source("upsc", "upsc", "Union Public Service Commission", "https://upsc.gov.in"),
    Source("ssc", "ssc", "Staff Selection Commission", "https://ssc.gov.in"),
    Source("ibps", "ibps", "Institute of Banking Personnel Selection", "https://www.ibps.in"),
    Source("rrb", "rrb", "Railway Recruitment Boards", "https://indianrailways.gov.in",
           notes="RRBs have separate regional sites; homepage is a placeholder."),
    Source("tnusrb", "tnusrb", "TN Uniformed Services Recruitment Board", "https://www.tnusrb.tn.gov.in"),
    Source("trb-tn", "trb-tn", "Teachers Recruitment Board, Tamil Nadu", "https://trb.tn.gov.in"),
]


OVERRIDE_PATH = Path(os.environ.get("EXAMPATH_SOURCES", Path(__file__).resolve().parent.parent / "sources.local.json"))


def apply_overrides(sources: list[Source], path: Path = OVERRIDE_PATH) -> list[Source]:
    """`backend/sources.local.json`: {"tnpsc": {"listing_url": "https://...", "adapter": "html_links"}}.
    Lets a person set confirmed listing pages without editing code."""
    if not path.exists():
        return sources
    cfg = json.loads(path.read_text(encoding="utf-8"))
    out = []
    for s in sources:
        o = cfg.get(s.id) or {}
        out.append(replace(s, listing_url=o.get("listing_url", s.listing_url), adapter=o.get("adapter", s.adapter)))
    return out


SOURCES = apply_overrides(SOURCES)


def get_source(source_id: str) -> Source:
    for s in SOURCES:
        if s.id == source_id:
            return s
    raise KeyError(source_id)
