"""Polite fetching: robots.txt first, identifying User-Agent, rate limit, timeouts.
Never bypasses CAPTCHAs, logins or blocks — a refusal becomes `Blocked` (-> manual review)."""
from __future__ import annotations

import time
import urllib.robotparser
from dataclasses import dataclass
from urllib.parse import urlparse

import requests

USER_AGENT = "ExamPathIndiaBot/0.1 (+informational; contact: site owner)"
MIN_DELAY_S = 3.0
TIMEOUT_S = 20


class Blocked(Exception):
    """robots.txt (or the server) says no. Human review needed — do not work around."""


class FetchError(Exception):
    pass


@dataclass
class Response:
    url: str
    status: int
    content: bytes
    content_type: str = ""

    @property
    def text(self) -> str:
        return self.content.decode("utf-8", errors="replace")


class Fetcher:
    def __init__(self, session: requests.Session | None = None, delay_s: float = MIN_DELAY_S):
        self.session = session or requests.Session()
        self.session.headers["User-Agent"] = USER_AGENT
        self.delay_s = delay_s
        self._robots: dict[str, urllib.robotparser.RobotFileParser | None] = {}
        self._last = 0.0

    def _wait(self) -> None:
        gap = time.monotonic() - self._last
        if gap < self.delay_s:
            time.sleep(self.delay_s - gap)
        self._last = time.monotonic()

    def allowed(self, url: str) -> bool:
        p = urlparse(url)
        origin = f"{p.scheme}://{p.netloc}"
        if origin not in self._robots:
            rp = urllib.robotparser.RobotFileParser()
            try:
                self._wait()
                r = self.session.get(f"{origin}/robots.txt", timeout=TIMEOUT_S)
                if r.status_code in (401, 403):
                    rp.disallow_all = True  # type: ignore[attr-defined]
                elif r.status_code >= 400:
                    rp.allow_all = True  # type: ignore[attr-defined]  # no robots.txt = no restriction stated
                else:
                    rp.parse(r.text.splitlines())
                self._robots[origin] = rp
            except requests.RequestException as e:
                raise FetchError(f"could not read robots.txt: {e}") from e
        return self._robots[origin].can_fetch(USER_AGENT, url)  # type: ignore[union-attr]

    def get(self, url: str) -> Response:
        if not self.allowed(url):
            raise Blocked(f"robots.txt disallows {url}")
        self._wait()
        try:
            r = self.session.get(url, timeout=TIMEOUT_S)
        except requests.RequestException as e:
            raise FetchError(str(e)) from e
        if r.status_code in (401, 403, 429):
            raise Blocked(f"server refused access (HTTP {r.status_code})")
        if r.status_code >= 400:
            raise FetchError(f"HTTP {r.status_code}")
        return Response(url, r.status_code, r.content, r.headers.get("content-type", ""))
