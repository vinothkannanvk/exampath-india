import io
import json

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from backend.collectors.fetch import Blocked, Response
from backend.collectors.models import Notice, make_id
from backend.collectors.registry import Source, apply_overrides
from backend.collectors.store import Store
from backend.export import build
from backend.extractors.fields import extract_fields, find_dates
from backend.extractors.pdf_text import extract_pdf_text
from backend.monitor import check_source

NOTICE = """NOTIFICATION No. 07/2026
Online applications are invited. Total 1,234 vacancies.
Starting date for submission of online application: 06.10.2026
Last date for submission of online application: 05.11.2026
Date of examination: 10 January 2027
Application fee Rs. 100/- ; exemption for SC/ST.
Minimum age 18 years. Maximum age 32 years.
"""


def make_pdf(text: str) -> bytes:
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    y = 800
    for line in text.splitlines():
        c.drawString(40, y, line); y -= 16
    c.save()
    return buf.getvalue()


def test_find_dates_formats():
    d = [x[2] for x in find_dates("05.11.2026, 5th November 2026, Nov 5, 2026, 31.02.2026")]
    assert d == ["2026-11-05"] * 3          # invalid 31.02 dropped


def test_fields_from_text():
    ex = extract_fields(NOTICE)
    got = {i["key"]: i["value"] for i in ex["items"]}
    assert got["notification_no"] == "07/2026"
    assert got["application_start"] == "2026-10-06"
    assert got["application_last_date"] == "2026-11-05"
    assert got["exam_date"] == "2027-01-10"
    assert got["fee_candidate"] == "100"
    assert all(i["snippet"] for i in ex["items"])          # every value traceable
    assert any(f.startswith("auto_extracted") for f in ex["flags"])


def test_conflicting_dates_are_flagged_not_chosen():
    ex = extract_fields("Last date to apply: 05.11.2026. Last date for fee payment: 08.11.2026.")
    assert not any(i["key"] == "application_last_date" for i in ex["items"])
    assert any(f.startswith("conflict:application_last_date") for f in ex["flags"])


def test_missing_date_is_flagged():
    assert "missing:application_last_date" in extract_fields("Some general text without dates.")["flags"]


def test_pdf_roundtrip_and_bad_inputs():
    r = extract_pdf_text(make_pdf(NOTICE))
    assert "05.11.2026" in r.text and not r.flags
    assert "not_a_pdf" in extract_pdf_text(b"<html>nope</html>").flags[0]
    assert "no_text_layer" in extract_pdf_text(make_pdf("")).flags[0]


class PdfFetcher:
    def __init__(self, blocked=False): self.blocked = blocked
    def get(self, url):
        if url.endswith(".pdf"):
            if self.blocked:
                raise Blocked("robots.txt disallows pdf")
            return Response(url, 200, make_pdf(NOTICE))
        return Response(url, 200, b'<a href="/n/g4.pdf">Notification No. 07/2026 Combined Civil Services Examination</a>')


def src():
    return Source("t", "tnpsc", "T", "https://x.gov.in", listing_url="https://x.gov.in/notices")


def test_monitor_downloads_pdf_and_stores_extracted(tmp_path):
    store = Store(tmp_path)
    check_source(src(), PdfFetcher(), store)
    row = store.load()[0]
    assert row["status"] == "pending"
    assert {i["key"] for i in row["extracted"]["items"]} >= {"application_last_date", "exam_date"}


def test_blocked_pdf_is_flagged_for_manual_review(tmp_path):
    store = Store(tmp_path)
    check_source(src(), PdfFetcher(blocked=True), store)
    row = store.load()[0]
    assert any("pdf_not_fetched" in f for f in row["flags"]) and not row["extracted"]


def test_export_hides_rejected_and_keeps_pending(tmp_path):
    a = Notice(make_id("ssc", "https://a/1"), "ssc", "A notice title", "https://a/1", "p", "2026-12-01T00:00:00+05:30")
    b = Notice(make_id("ssc", "https://a/2"), "ssc", "B notice title", "https://a/2", "p", "2026-12-02T00:00:00+05:30", status="rejected")
    out = build([a.to_dict(), b.to_dict()])
    assert [n["title"] for n in out["notices"]] == ["A notice title"]


def test_listing_url_override_file(tmp_path):
    f = tmp_path / "s.json"
    f.write_text(json.dumps({"t": {"listing_url": "https://x.gov.in/new"}}))
    assert apply_overrides([src()], f)[0].listing_url == "https://x.gov.in/new"
    assert apply_overrides([src()], tmp_path / "missing.json")[0].listing_url == "https://x.gov.in/notices"
