"""PDF -> text. Text-layer PDFs only; scanned PDFs are flagged for manual review (no OCR, no guessing)."""
from __future__ import annotations

import io
from dataclasses import dataclass, field

MAX_BYTES = 15 * 1024 * 1024
MAX_PAGES = 20


@dataclass
class PdfResult:
    text: str = ""
    pages: int = 0
    flags: list[str] = field(default_factory=list)


def extract_pdf_text(data: bytes) -> PdfResult:
    res = PdfResult()
    if len(data) > MAX_BYTES:
        res.flags.append("pdf_too_large: skipped, review manually")
        return res
    if not data.startswith(b"%PDF"):
        res.flags.append("not_a_pdf: downloaded file is not a PDF, review manually")
        return res
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(data)) as pdf:
            res.pages = len(pdf.pages)
            chunks = [(p.extract_text() or "") for p in pdf.pages[:MAX_PAGES]]
            if res.pages > MAX_PAGES:
                res.flags.append(f"only_first_{MAX_PAGES}_pages_read")
    except Exception as e:  # corrupt / encrypted PDFs
        res.flags.append(f"pdf_unreadable: {type(e).__name__}")
        return res
    res.text = "\n".join(chunks).strip()
    if len(res.text) < 50:
        res.flags.append("no_text_layer: scanned PDF, needs manual review")
    return res
