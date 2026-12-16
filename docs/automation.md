# Automatic collection — what it does and what it does NOT do

**Flow:** monitor checks official listing pages → finds notification links → downloads PDFs (only if robots.txt allows) → extracts *candidate* dates/fees/age/vacancies with the sentence they came from → `pending.json` → `python -m backend.export` writes `public/data/auto-notices.json` → the website loads it and shows each notice as **"Auto-collected — NOT verified"**.

Auto-collected facts never feed "Applications Open", countdowns, filters or stats. Only a person can promote a record to Verified.

## Set it up (you do this part)
1. Open the authority's site, find the page that lists notifications, check its robots.txt / terms.
2. `copy backend\sources.local.example.json backend\sources.local.json` and paste the URL(s). Source ids: tnpsc, upsc, ssc, ibps, rrb, tnusrb, trb-tn.
3. `python -m backend.monitor` then `python -m backend.export`, then `npm run dev`.
4. For daily runs, push the project to GitHub; `.github/workflows/collect.yml` runs it. It has **never been run** — trigger "Run workflow" once and read the log before trusting it. Commit `backend/sources.local.json` (URLs are not secrets) so Actions can read it.

## Known limits
- Tested only with fake pages/PDFs (offline). Not tested on any live official site.
- Sites that disallow robots or return 401/403/429 become `manual_review`; scanned PDFs are flagged (no OCR).
- Extraction can be wrong; every value shows its source sentence and conflicts are flagged, not resolved.
- Generic link finder: a site with JavaScript-only listings needs a custom adapter.
