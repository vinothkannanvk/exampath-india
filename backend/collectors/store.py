"""JSON-file store (free, no database). Swapped for Supabase in Phase 2 without touching adapters."""
from __future__ import annotations

import json
from pathlib import Path

from .models import Notice, SourceResult, title_key

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


class Store:
    def __init__(self, data_dir: Path = DATA_DIR):
        self.dir = data_dir
        self.dir.mkdir(parents=True, exist_ok=True)
        self.pending_path = self.dir / "pending.json"
        self.history_path = self.dir / "history.jsonl"

    def load(self) -> list[dict]:
        if not self.pending_path.exists():
            return []
        return json.loads(self.pending_path.read_text(encoding="utf-8"))

    def save(self, notices: list[dict]) -> None:
        tmp = self.pending_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(notices, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(self.pending_path)

    def add_new(self, candidates: list[Notice]) -> list[Notice]:
        """Add notices not seen before. Duplicate = same URL, or same title from the same authority.
        A same-title/different-URL match is still stored but FLAGGED for review (could be a corrigendum)."""
        existing = self.load()
        ids = {n["id"] for n in existing}
        titles = {title_key(n["authority_id"], n["title"]) for n in existing}
        added: list[Notice] = []
        for c in candidates:
            if c.id in ids:
                continue
            if title_key(c.authority_id, c.title) in titles:
                c.flags.append("possible_duplicate_or_update: same title already seen under a different URL")
            ids.add(c.id)
            titles.add(title_key(c.authority_id, c.title))
            existing.append(c.to_dict())
            added.append(c)
        if added:
            self.save(existing)
        return added

    def log(self, result: SourceResult) -> None:
        with self.history_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(result.to_dict(), ensure_ascii=False) + "\n")

    def update(self, notice_id: str, patch: dict) -> None:
        rows = self.load()
        for r in rows:
            if r["id"] == notice_id:
                r.update(patch)
        self.save(rows)
