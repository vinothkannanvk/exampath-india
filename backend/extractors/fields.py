"""Pull CANDIDATE facts out of notification text. Every value keeps the sentence it came from
(`snippet`) so a human can check it. Conflicts are flagged, never silently resolved."""
from __future__ import annotations

import re
from datetime import date

MONTHS = {m: i for i, m in enumerate(
    ["january", "february", "march", "april", "may", "june", "july", "august",
     "september", "october", "november", "december"], 1)}
MON_ABBR = {k[:3]: v for k, v in MONTHS.items()}

_NUM = re.compile(r"\b(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{4})\b")
_DMY = re.compile(r"\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})\b")
_MDY = re.compile(r"\b([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b")

LABELS = {
    "application_start": re.compile(r"(commencement|start(?:ing)?\s+(?:date|of)|opens?\b|from\s+the\s+date|available\s+from|registration\s+(?:starts|begins))", re.I),
    "application_last_date": re.compile(r"(last\s+date|closing\s+date|last\s+day|closes?\b|up\s*to|till|deadline)", re.I),
    "exam_date": re.compile(r"(date\s+of\s+(?:the\s+)?(?:written\s+)?exam|exam(?:ination)?\s+date|written\s+exam|computer\s+based\s+test|CBT|prelim)", re.I),
}


def _mk(y: int, m: int, d: int) -> str | None:
    try:
        return date(y, m, d).isoformat()
    except ValueError:
        return None


def find_dates(text: str) -> list[tuple[int, int, str]]:
    """(start, end, ISO date) for every recognisable date."""
    out: list[tuple[int, int, str]] = []
    for m in _NUM.finditer(text):
        iso = _mk(int(m.group(3)), int(m.group(2)), int(m.group(1)))
        if iso:
            out.append((m.start(), m.end(), iso))
    for m in _DMY.finditer(text):
        mon = MONTHS.get(m.group(2).lower()) or MON_ABBR.get(m.group(2).lower()[:3])
        iso = _mk(int(m.group(3)), mon, int(m.group(1))) if mon else None
        if iso:
            out.append((m.start(), m.end(), iso))
    for m in _MDY.finditer(text):
        mon = MONTHS.get(m.group(1).lower()) or MON_ABBR.get(m.group(1).lower()[:3])
        iso = _mk(int(m.group(3)), mon, int(m.group(2))) if mon else None
        if iso:
            out.append((m.start(), m.end(), iso))
    out.sort()
    dedup: list[tuple[int, int, str]] = []
    for t in out:
        if not dedup or t[0] >= dedup[-1][1]:
            dedup.append(t)
    return dedup


def _snippet(text: str, a: int, b: int, pad: int = 70) -> str:
    return " ".join(text[max(0, a - pad): b + pad].split())


def extract_fields(text: str) -> dict:
    """Return {"items": [{key,label,value,snippet}], "flags": [...]}."""
    items: list[dict] = []
    flags: list[str] = ["auto_extracted: not verified against the official notification"]
    flat = re.sub(r"[ \t]+", " ", text)

    m = re.search(r"(?:Notification|Advt\.?|Advertisement)\s*(?:No\.?|Number)\s*[:.\-]?\s*([A-Za-z0-9][A-Za-z0-9/.\-]{1,30})", flat, re.I)
    if m:
        items.append({"key": "notification_no", "label": "Notification / advertisement no.", "value": m.group(1).rstrip(".-"), "snippet": _snippet(flat, m.start(), m.end())})

    dates = find_dates(flat)
    # Each date belongs to the NEAREST preceding label only (stops one line's label bleeding into the next).
    by_key: dict[str, dict[str, str]] = {k: {} for k in LABELS}
    for a, b, iso in dates:
        before = flat[max(0, a - 110): a]
        best, best_dist = None, 10**9
        for key, rx in LABELS.items():
            for m in rx.finditer(before):
                dist = len(before) - m.end()
                if dist < best_dist:
                    best, best_dist = key, dist
        if best:
            by_key[best].setdefault(iso, _snippet(flat, a, b))
    names = {"application_start": "Application start", "application_last_date": "Last date to apply", "exam_date": "Exam date"}
    for key, found in by_key.items():
        label = names[key]
        if len(found) == 1:
            (iso, snip), = found.items()
            items.append({"key": key, "label": label, "value": iso, "snippet": snip})
        elif len(found) > 1:
            flags.append(f"conflict:{key}: several candidate dates ({', '.join(sorted(found))}) — not chosen automatically")
            for iso, snip in sorted(found.items()):
                items.append({"key": key + "_candidate", "label": label + " (candidate)", "value": iso, "snippet": snip})

    fees = [(m.start(), m.end(), m.group(1)) for m in re.finditer(r"(?:Rs\.?|₹|INR)\s*/?-?\s*([0-9][0-9,]*)", flat)]
    seen: set[str] = set()
    for a, b, v in fees:
        if re.search(r"fee|fees|payment|exemption", flat[max(0, a - 120): b + 60], re.I) and v not in seen:
            seen.add(v)
            items.append({"key": "fee_candidate", "label": "Fee mentioned (₹)", "value": v.replace(",", ""), "snippet": _snippet(flat, a, b)})
    if len(seen) > 1:
        flags.append("fee: several amounts found (categories differ) — read the notification")

    for m in re.finditer(r"(?:total\s+)?(?:number\s+of\s+)?(\d[\d,]*)\s+(?:vacancies|posts)\b|vacancies\s*[:\-]\s*(\d[\d,]*)", flat, re.I):
        v = (m.group(1) or m.group(2)).replace(",", "")
        items.append({"key": "vacancies_candidate", "label": "Vacancies mentioned", "value": v, "snippet": _snippet(flat, m.start(), m.end())})
    if len([i for i in items if i["key"] == "vacancies_candidate"]) > 1:
        flags.append("vacancies: several numbers found (post-wise?) — totals not computed")

    for m in re.finditer(r"(?:minimum|maximum|upper|lower)?\s*age[^.\n]{0,80}?(\d{2})\s*years", flat, re.I):
        items.append({"key": "age_candidate", "label": "Age mentioned (years)", "value": m.group(1), "snippet": _snippet(flat, m.start(), m.end())})

    if not any(i["key"] in ("application_last_date", "application_last_date_candidate") for i in items):
        flags.append("missing:application_last_date")
    return {"items": items, "flags": flags}
