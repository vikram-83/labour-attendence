import logging

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.config import settings
from app.schemas.request_schema import TextGenerateRequest
from app.schemas.response_schema import StudyContent
from app.services import ai_service
from app.services.pdf_service import extract_text_from_pdf_bytes
from app.utils.validators import validate_num_questions, validate_pdf_upload, validate_text

logger = logging.getLogger("routes")
router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok", "model": settings.GEMINI_MODEL, "geminiConfigured": bool(settings.GEMINI_API_KEY)}


@router.post("/generate/pdf", response_model=StudyContent)
def generate_from_pdf(
    file: UploadFile = File(...),
    num_questions: int = Form(settings.DEFAULT_NUM_QUESTIONS),
    title: str = Form(""),
):
    data = file.file.read()
    validate_pdf_upload(file.filename, file.content_type, len(data))
    num_questions = validate_num_questions(num_questions)

    try:
        text = extract_text_from_pdf_bytes(data)
    except Exception as exc:  # corrupt or encrypted pdf
        logger.exception("PDF extraction failed")
        raise HTTPException(status_code=422, detail=f"Could not read the PDF: {exc}")

    validate_text(text)
    try:
        result = ai_service.generate_study_content(text, num_questions, title or None)
    except ai_service.AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    result.sourceType = "pdf"
    result.originalFileName = file.filename
    return result


@router.post("/generate/text", response_model=StudyContent)
def generate_from_text(payload: TextGenerateRequest):
    num_questions = validate_num_questions(payload.numQuestions)
    validate_text(payload.text)
    try:
        result = ai_service.generate_study_content(payload.text, num_questions, payload.title)
    except ai_service.AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc))

    result.sourceType = "text"
    result.originalFileName = ""
    return result
