import json

from backend.collectors.adapters import parse_html_links, parse_rss
from backend.collectors.fetch import Blocked, Fetcher, FetchError, Response
from backend.collectors.models import Notice, make_id, normalize_url
from backend.collectors.registry import Source
from backend.collectors.store import Store
from backend.monitor import check_source, run

HTML = """
<html><body>
<a href="/docs/group4_notification.pdf">Notification No. 07/2026 – Combined Civil Services Examination-IV</a>
<a href="/recruitment/vao">Recruitment of Village Administrative Officer</a>
<a href="/about">About us</a>
<a href="#top">Notification top</a>
<a href="javascript:void(0)">Notification popup link</a>
<a href="/docs/group4_notification.pdf">Notification No. 07/2026 – Combined Civil Services Examination-IV</a>
<a href="/x">Hi</a>
</body></html>
"""


class FakeFetcher:
    """Stands in for Fetcher: no network."""
    def __init__(self, pages=None, exc=None):
        self.pages, self.exc = pages or {}, exc
    def get(self, url):
        if self.exc:
            raise self.exc
        return Response(url, 200, self.pages[url].encode())


def src(listing="https://example.gov.in/notices"):
    return Source("t", "tnpsc", "Test", "https://example.gov.in", listing_url=listing)


def test_html_parser_keeps_notification_links_only_and_dedupes():
    c = parse_html_links(HTML, "https://example.gov.in/notices")
    urls = [x.url for x in c]
    assert urls == ["https://example.gov.in/docs/group4_notification.pdf",
                    "https://example.gov.in/recruitment/vao"]
    assert c[0].is_pdf and not c[1].is_pdf


def test_rss_parser():
    xml = "<rss><channel><item><title>New Recruitment 2026</title><link>https://a.gov.in/n1</link></item></channel></rss>"
    assert [x.title for x in parse_rss(xml, "https://a.gov.in")] == ["New Recruitment 2026"]
    assert parse_rss("not xml", "https://a.gov.in") == []


def test_id_is_stable_across_url_noise():
    assert make_id("tnpsc", "https://A.gov.in/x/#frag") == make_id("tnpsc", "https://a.gov.in/x")
    assert normalize_url("https://a.gov.in/x/") == "https://a.gov.in/x"


def test_new_notices_saved_as_pending_and_duplicates_skipped(tmp_path):
    store = Store(tmp_path)
    f = FakeFetcher({"https://example.gov.in/notices": HTML})
    r1 = check_source(src(), f, store)
    assert (r1.outcome, r1.found, r1.new) == ("ok", 2, 2)
    assert all(n["status"] == "pending" for n in store.load())
    r2 = check_source(src(), f, store)
    assert (r2.found, r2.new) == (2, 0)          # nothing re-added
    assert len(store.load()) == 2


def test_same_title_new_url_is_stored_but_flagged(tmp_path):
    store = Store(tmp_path)
    a = Notice(make_id("tnpsc", "https://a/1"), "tnpsc", "Group 4 Notification 2026", "https://a/1", "p", "t")
    b = Notice(make_id("tnpsc", "https://a/2"), "tnpsc", "Group 4 notification 2026", "https://a/2", "p", "t")
    store.add_new([a]); store.add_new([b])
    rows = store.load()
    assert len(rows) == 2 and rows[1]["flags"]


def test_unconfigured_source_is_reported_not_skipped(tmp_path):
    r = check_source(src(listing=None), FakeFetcher(), Store(tmp_path))
    assert r.outcome == "needs_configuration"


def test_blocked_source_goes_to_manual_review(tmp_path):
    r = check_source(src(), FakeFetcher(exc=Blocked("robots.txt disallows")), Store(tmp_path))
    assert r.outcome == "manual_review"


def test_error_is_recorded_and_other_sources_still_run(tmp_path, monkeypatch):
    import backend.monitor as m
    good = Source("good", "ssc", "Good", "https://g.gov.in", listing_url="https://g.gov.in/n")
    bad = Source("bad", "upsc", "Bad", "https://b.gov.in", listing_url="https://b.gov.in/n")
    monkeypatch.setattr(m, "SOURCES", [bad, good])
    monkeypatch.setattr(m, "get_source", lambda i: {"good": good, "bad": bad}[i])

    class Mixed:
        def get(self, url):
            if "b.gov" in url:
                raise FetchError("timeout")
            return Response(url, 200, b'<a href="/r">Recruitment notification 2026</a>')

    res = run(None, fetcher=Mixed(), store=Store(tmp_path))
    assert [r.outcome for r in res] == ["error", "ok"]
    lines = (tmp_path / "history.jsonl").read_text().splitlines()
    assert len(lines) == 2 and json.loads(lines[0])["source_id"] == "bad"


def test_dry_run_writes_nothing(tmp_path):
    store = Store(tmp_path)
    run(["tnpsc"], dry_run=True, fetcher=FakeFetcher(), store=store)
    assert not store.pending_path.exists() and not store.history_path.exists()


class FakeSession:
    def __init__(self, robots, status=200):
        self.headers, self.robots, self.status = {}, robots, status
        self.calls = []
    def get(self, url, timeout=0):
        self.calls.append(url)
        class R: pass
        r = R(); r.headers = {}
        if url.endswith("/robots.txt"):
            r.status_code, r.text, r.content = 200, self.robots, b""
        else:
            r.status_code, r.text, r.content = self.status, "ok", b"ok"
        return r


def test_robots_disallow_is_respected_and_page_never_requested():
    s = FakeSession("User-agent: *\nDisallow: /Document/")
    f = Fetcher(s, delay_s=0)
    try:
        f.get("https://x.gov.in/Document/a.pdf")
        assert False, "should have been blocked"
    except Blocked:
        pass
    assert not any("Document" in c and not c.endswith("robots.txt") for c in s.calls)
    assert f.get("https://x.gov.in/notices").status == 200


def test_http_403_is_blocked_not_retried():
    f = Fetcher(FakeSession("", status=403), delay_s=0)
    try:
        f.get("https://x.gov.in/notices")
        assert False
    except Blocked:
        pass
