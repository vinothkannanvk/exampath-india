"""Run the monitor manually:

    python -m backend.monitor                 # all sources
    python -m backend.monitor --source tnpsc  # one source
    python -m backend.monitor --dry-run       # check, but don't write pending.json

Every outcome is logged as one JSON line to stdout and appended to backend/data/history.jsonl.
Nothing found here is published — it lands in pending.json for human verification.
"""
from __future__ import annotations

import argparse
import json
import logging
import sys

from .collectors.adapters import ADAPTERS
from .collectors.fetch import Blocked, FetchError, Fetcher
from .collectors.models import Notice, SourceResult, make_id, now_iso
from .collectors.registry import SOURCES, Source, get_source
from .collectors.store import Store
from .extractors.fields import extract_fields
from .extractors.pdf_text import extract_pdf_text

log = logging.getLogger("monitor")


def jlog(event: str, **kw) -> None:
    print(json.dumps({"ts": now_iso(), "event": event, **kw}, ensure_ascii=False))


def check_source(src: Source, fetcher: Fetcher, store: Store, dry_run: bool = False) -> SourceResult:
    when = now_iso()
    if not src.listing_url:
        return SourceResult(src.id, when, "needs_configuration",
                            "No listing_url set. A person must find the official notifications page and confirm it is allowed.")
    try:
        resp = fetcher.get(src.listing_url)
    except Blocked as e:
        return SourceResult(src.id, when, "manual_review", f"Automatic access not permitted: {e}")
    except FetchError as e:
        return SourceResult(src.id, when, "error", str(e))

    parse = ADAPTERS.get(src.adapter)
    if parse is None:
        return SourceResult(src.id, when, "error", f"unknown adapter '{src.adapter}'")
    cands = parse(resp.text, src.listing_url)
    notices = [Notice(make_id(src.authority_id, c.url), src.authority_id, c.title, c.url,
                      src.listing_url, when, c.is_pdf) for c in cands]
    if dry_run:
        return SourceResult(src.id, when, "ok", "dry run (nothing saved)", len(notices), 0)
    added = store.add_new(notices)
    for n in added:
        if n.is_pdf:
            enrich_from_pdf(n, fetcher, store)
    return SourceResult(src.id, when, "ok", "", len(notices), len(added))


def enrich_from_pdf(n: Notice, fetcher: Fetcher, store: Store) -> None:
    """Download the PDF (only if robots.txt allows) and attach extracted CANDIDATE fields."""
    try:
        resp = fetcher.get(n.url)
    except Blocked as e:
        store.update(n.id, {"flags": n.flags + [f"pdf_not_fetched: {e} — open it manually"]})
        return
    except Exception as e:  # a bad PDF must never lose the notice or stop the run
        store.update(n.id, {"flags": n.flags + [f"pdf_fetch_error: {e!r}"]})
        return
    pdf = extract_pdf_text(resp.content)
    ex = extract_fields(pdf.text) if pdf.text else {"items": [], "flags": []}
    ex["flags"] = pdf.flags + ex["flags"]
    store.update(n.id, {"extracted": ex})


def run(source_ids: list[str] | None = None, dry_run: bool = False,
        fetcher: Fetcher | None = None, store: Store | None = None) -> list[SourceResult]:
    fetcher, store = fetcher or Fetcher(), store or Store()
    sources = [get_source(i) for i in source_ids] if source_ids else SOURCES
    results = []
    for src in sources:
        try:
            r = check_source(src, fetcher, store, dry_run)
        except Exception as e:  # one broken source must never stop the others
            r = SourceResult(src.id, now_iso(), "error", f"unexpected: {e!r}")
        if not dry_run:
            store.log(r)
        jlog("source_checked", **r.to_dict())
        results.append(r)
    return results


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--source", action="append", help="source id (repeatable)")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)
    results = run(args.source, args.dry_run)
    summary = {o: sum(r.outcome == o for r in results) for o in {r.outcome for r in results}}
    jlog("run_finished", summary=summary)
    return 0


if __name__ == "__main__":
    sys.exit(main())
