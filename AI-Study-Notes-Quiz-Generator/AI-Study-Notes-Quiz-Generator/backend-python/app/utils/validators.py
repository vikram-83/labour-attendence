from typing import Optional

from fastapi import HTTPException

from app.config import settings

MIN_TEXT_CHARS = 200
MAX_TEXT_CHARS = 400000


def validate_pdf_upload(filename: Optional[str], content_type: Optional[str], size: int) -> None:
    if not filename or not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    if content_type not in (None, "application/pdf", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Invalid content type; expected application/pdf.")
    if size == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if size > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"File exceeds {settings.MAX_FILE_SIZE_MB} MB limit.")


def validate_text(text: str) -> None:
    if len(text.strip()) < MIN_TEXT_CHARS:
        raise HTTPException(
            status_code=422,
            detail=f"Not enough text to generate notes (need at least {MIN_TEXT_CHARS} characters). "
            "Scanned PDFs without a text layer are not supported.",
        )
    if len(text) > MAX_TEXT_CHARS:
        raise HTTPException(status_code=413, detail="Text is too long. Please upload a smaller document.")


def validate_num_questions(n: int) -> int:
    return max(1, min(30, int(n)))
