# ExamPath India

*Find Your Exam. Know the Dates. Apply with Confidence.*

Government exam information portal (Central + Tamil Nadu first). **Phase 1** = working local website.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 33 unit tests (countdown, filters, chatbot, i18n)
npm run build      # typecheck + production build -> dist/
```
No credentials needed — the site runs in **local demo mode**.

## What Phase 1 includes
Home dashboard (stats computed from data), search + suggestions, combinable filters (URL-synced), sorting, exam details page, IST countdown (7-day / 24-hour warnings, stops at deadline), English/தமிழ் (persisted), saved exams (browser-only), rule-based ExamBuddy chatbot (`ChatProvider` interface for a future AI backend).

## Data integrity
- `SAMPLE —` records are fictional, flagged `SAMPLE DATA — NOT AN OFFICIAL EXAM NOTICE`, and have no clickable links.
- `ref-*` records contain only a real exam name + authority homepage. **No dates, fees or eligibility** — shown as "Information unavailable" until verified.
- Status is derived from published dates only. A countdown never proves a portal is accepting applications.
- Authority homepages in `src/data/authorities.ts` must be re-confirmed before relying on them (the RRB entry is a placeholder — RRBs have regional sites).

## Automatic collection
See `docs/automation.md`. Python collector -> `public/data/auto-notices.json` -> site shows records as **Auto-collected — NOT verified**. Needs you to set official listing URLs; never run against a live site yet.

## Known limitations (Phase 1)
No database, admin dashboard, or Python collectors yet (Phases 2–3). Monitoring is **not** configured. Tamil text is a convenience summary, not an official translation. Fonts load from Google Fonts (falls back to system fonts offline). Not yet deployed.

## Next
Phase 2: Supabase schema + migrations, admin dashboard, verification/publish workflow. Phase 3: Python collectors. Phase 4: hardening and deployment docs.
