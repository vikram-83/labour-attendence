# Architecture

```
Browser (frontend, :3000)
   │  fetch + JWT
   ▼
backend-node (Express gateway, :5000) ──► MongoDB (:27017)
   │  axios (multipart / JSON)
   ▼
backend-python (FastAPI, :8000) ──► Google Gemini (gemini-2.5-flash)
```

## Responsibilities
| Service | Role |
|---|---|
| **frontend** | Static HTML/CSS/vanilla JS. `js/api.js` wraps `fetch` and attaches `Authorization: Bearer <jwt>`. |
| **backend-node** | Auth (bcryptjs + JWT), upload handling (multer), forwards to Python via `pythonService.js`, deletes temp files via `storageService.js`, stores `StudySession` and `QuizResult`, serves history/profile. |
| **backend-python** | Stateless AI service: PyMuPDF text extraction → cleaning → chunking → Gemini prompts → Pydantic validation. |

## Generation flow
1. User uploads a PDF (or pastes text) on `upload.html`.
2. `POST /api/study/generate` (multer saves the PDF to `backend-node/uploads`).
3. Node forwards to `POST /api/generate/pdf|text` on Python.
4. Python extracts text, cleans it (`text_cleaner.py`). Documents over `MAX_DIRECT_CHARS` are split by `chunk_service.py` and each chunk is condensed first.
5. `ai_service.py` makes two Gemini calls (notes, then quiz) with the strict system prompt; JSON is parsed by `json_parser.py` and validated by `response_schema.py`. Invalid questions are dropped.
6. Node deletes the temp file (always, in `finally`), saves a `StudySession`, and returns it.
7. `quiz.js` checks answers against `correctAnswer`, then posts to `/api/quiz/submit`; the server recomputes the score and stores a `QuizResult`.

## Security
- Passwords hashed with bcrypt; JWT required on all non-auth routes; every query is scoped by `userId`.
- PDF-only uploads, size limited, random server-side filenames, deleted after processing.
- Auth routes rate limited. All user-generated content is HTML-escaped on the frontend.
- The Gemini key lives only in `backend-python/.env`.
