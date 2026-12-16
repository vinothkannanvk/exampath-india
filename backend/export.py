"""Write the website's data file from pending.json.

    python -m backend.export            # -> public/data/auto-notices.json

Everything exported stays `verification: pending`; the website labels it as auto-collected.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from .collectors.models import now_iso
from .collectors.store import Store

DEFAULT_OUT = Path(__file__).resolve().parent.parent / "public" / "data" / "auto-notices.json"


def build(rows: list[dict]) -> dict:
    notices = []
    for n in rows:
        if n.get("status") == "rejected":
            continue
        ex = n.get("extracted") or {}
        notices.append({
            "id": n["id"], "authorityId": n["authority_id"], "title": n["title"], "url": n["url"],
            "sourcePage": n["source_page"], "discoveredAt": n["discovered_at"], "isPdf": n.get("is_pdf", False),
            "flags": list(n.get("flags", [])) + list(ex.get("flags", [])),
            "items": ex.get("items", []),
        })
    notices.sort(key=lambda x: x["discoveredAt"], reverse=True)
    return {"generatedAt": now_iso(), "notices": notices}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args(argv)
    data = build(Store().load())
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"event": "exported", "notices": len(data["notices"]), "out": str(args.out)}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
