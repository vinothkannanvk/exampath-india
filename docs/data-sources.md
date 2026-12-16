# Data sources & collector status (updated 2026-10-17)

| Source | Registered | listing_url | Tested against live site |
|---|---|---|---|
| TNPSC, UPSC, SSC, IBPS, RRB, TNUSRB, TN TRB | yes | **not set** | **no** |

- `needs_configuration`: a person must open the official site, find the notifications page, check robots.txt + terms, then set `listing_url` in `backend/collectors/registry.py`.
- TNPSC: `robots.txt` disallowed `/Document/` PDFs when checked on 2026-10-17, so those PDFs must be reviewed manually.
- Implemented + unit-tested (offline fakes): robots.txt check, HTML-link and RSS adapters, duplicate detection, pending store, history log, per-source error isolation.
- NOT done: PDF extraction (Step 2), review/publish flow (Step 3), scheduling (Step 4). No monitoring is running.

## Run manually
```bash
pip install -r backend/requirements.txt
python -m backend.monitor --dry-run
python -m pytest backend -q
```
