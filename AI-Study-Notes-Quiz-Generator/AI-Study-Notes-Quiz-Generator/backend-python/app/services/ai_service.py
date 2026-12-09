import logging
import time
from typing import List, Optional

from google import genai
from google.genai import types
from pydantic import ValidationError

from app.config import settings
from app.prompts.notes_prompt import build_chunk_condense_prompt, build_notes_prompt
from app.prompts.quiz_prompt import build_quiz_prompt
from app.prompts.system_prompt import SYSTEM_PROMPT
from app.schemas.response_schema import KeyConcept, Question, StudyContent
from app.services.chunk_service import split_into_chunks
from app.services.text_cleaner import clean_text
from app.utils.json_parser import parse_json_response

logger = logging.getLogger("ai_service")


class AIServiceError(Exception):
    pass


_client: Optional[genai.Client] = None


def _get_client() -> genai.Client:
    global _client
    if not settings.GEMINI_API_KEY:
        raise AIServiceError("GEMINI_API_KEY is not configured on the AI service.")
    if _client is None:
        _client = genai.Client(api_key=settings.GEMINI_API_KEY)
    return _client


def _call_gemini_json(prompt: str, retries: int = 2) -> dict:
    client = _get_client()
    config = types.GenerateContentConfig(
        system_instruction=SYSTEM_PROMPT,
        response_mime_type="application/json",
        temperature=0.4,
    )
    last_error: Optional[Exception] = None
    for attempt in range(retries + 1):
        try:
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL, contents=prompt, config=config
            )
            return parse_json_response(response.text)
        except ValueError as exc:  # invalid JSON -> retry
            last_error = exc
            logger.warning("Invalid JSON from model (attempt %s): %s", attempt + 1, exc)
        except Exception as exc:  # network / quota / API errors
            last_error = exc
            logger.warning("Gemini call failed (attempt %s): %s", attempt + 1, exc)
        if attempt < retries:
            time.sleep(1.5 * (attempt + 1))
    raise AIServiceError(f"AI generation failed: {last_error}")


def _prepare_source(text: str) -> str:
    """Clean text; if it is too large, condense chunk by chunk so it fits in one prompt."""
    cleaned = clean_text(text)
    if len(cleaned) <= settings.MAX_DIRECT_CHARS:
        return cleaned
    chunks = split_into_chunks(cleaned, settings.CHUNK_SIZE)
    logger.info("Large document: condensing %s chunks", len(chunks))
    condensed: List[str] = []
    for i, chunk in enumerate(chunks, start=1):
        data = _call_gemini_json(build_chunk_condense_prompt(chunk, i, len(chunks)))
        condensed.append(str(data.get("condensed", "")).strip())
    merged = "\n\n".join(c for c in condensed if c)
    return merged[: settings.MAX_DIRECT_CHARS * 2]


def generate_study_content(text: str, num_questions: int, title_hint: Optional[str] = None) -> StudyContent:
    source = _prepare_source(text)

    notes = _call_gemini_json(build_notes_prompt(source, title_hint))
    quiz = _call_gemini_json(build_quiz_prompt(source, num_questions))

    try:
        concepts = [KeyConcept(**c) for c in notes.get("keyConcepts", [])]
        questions = []
        for q in quiz.get("questions", []):
            try:
                questions.append(Question(**q))
            except (ValidationError, TypeError) as exc:
                logger.warning("Dropping invalid question: %s", exc)
        return StudyContent(
            title=(title_hint or notes.get("title") or "Untitled Study Session")[:120],
            summary=str(notes.get("summary", "")).strip(),
            keyConcepts=concepts,
            questions=questions,
        )
    except (ValidationError, TypeError) as exc:
        raise AIServiceError(f"AI returned an unexpected structure: {exc}")
