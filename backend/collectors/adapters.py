"""Source adapters: each turns a fetched listing page/feed into candidate links.
Different sites use different methods, so adapters are small and swappable."""
from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from urllib.parse import urljoin

from bs4 import BeautifulSoup

KEYWORDS = re.compile(
    r"notification|recruitment|advertisement|advt|vacanc|examination|exam\b|notice|apply|"
    r"அறிவிப்பு|தேர்வு",
    re.I,
)
MIN_TITLE_LEN = 8


@dataclass
class Candidate:
    title: str
    url: str
    is_pdf: bool


def parse_html_links(html: str, base_url: str) -> list[Candidate]:
    """Pick anchors that look like notifications. Deliberately conservative; humans verify later."""
    soup = BeautifulSoup(html, "html.parser")
    seen: set[str] = set()
    out: list[Candidate] = []
    for a in soup.find_all("a", href=True):
        href = a["href"].strip()
        if href.startswith(("#", "javascript:", "mailto:", "tel:")):
            continue
        url = urljoin(base_url, href)
        title = " ".join(a.get_text(" ").split())
        is_pdf = url.lower().split("?")[0].endswith(".pdf")
        if len(title) < MIN_TITLE_LEN or not (KEYWORDS.search(title) or is_pdf and KEYWORDS.search(url)):
            continue
        if url in seen:
            continue
        seen.add(url)
        out.append(Candidate(title, url, is_pdf))
    return out


def parse_rss(xml_text: str, base_url: str) -> list[Candidate]:
    out: list[Candidate] = []
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return out
    for item in root.iter():
        if item.tag.split("}")[-1] not in ("item", "entry"):
            continue
        title = link = ""
        for child in item:
            tag = child.tag.split("}")[-1]
            if tag == "title":
                title = (child.text or "").strip()
            elif tag == "link":
                link = (child.text or child.attrib.get("href") or "").strip()
        if title and link:
            url = urljoin(base_url, link)
            out.append(Candidate(title, url, url.lower().split("?")[0].endswith(".pdf")))
    return out


ADAPTERS = {"html_links": parse_html_links, "rss": parse_rss}
