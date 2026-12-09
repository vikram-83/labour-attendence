# API Documentation

All Node responses: `{ "success": true, "message": "...", "data": {...} }` or `{ "success": false, "message": "..." }`.
Protected routes need `Authorization: Bearer <token>`. Base URL: `http://localhost:5000/api`.

## Auth
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/auth/register` | `{name, email, password}` | `{token, user}` |
| POST | `/auth/login` | `{email, password}` | `{token, user}` |
| GET | `/auth/me` | | `{user}` |

## Study (protected)
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/study/generate` | `multipart/form-data`: `file` (PDF) **or** `text`; optional `title`, `numQuestions` (3-30) | `{session}` |
| GET | `/study/:id` | | `{session}` (StudySession schema) |
| DELETE | `/study/:id` | | deletes session + its results |

## Quiz (protected)
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/quiz/submit` | `{sessionId, answers: [Number], timeTakenSeconds}` (`-1` = unanswered) | `{result}` with `score`, `percentage` |
| GET | `/quiz/results/:sessionId` | | `{results}` |

## History & User (protected)
| Method | Path | Notes |
|---|---|---|
| GET | `/history` | `{history, recentResults}` |
| GET | `/user/profile` | `{user, stats}` |
| PUT | `/user/profile` | `{name?, email?}` |
| PUT | `/user/password` | `{currentPassword, newPassword}` |
| DELETE | `/user/account` | removes user and all data |
| GET | `/health` | gateway health (public) |

## Python AI service (internal, `http://localhost:8000`, docs at `/docs`)
| Method | Path | Input |
|---|---|---|
| GET | `/api/health` | |
| POST | `/api/generate/pdf` | form: `file`, `num_questions`, `title` |
| POST | `/api/generate/text` | JSON: `{text, title?, numQuestions}` |

Response (`StudyContent`): `title, sourceType, originalFileName, summary, keyConcepts[], questions[]`; Node adds `userId` when saving.
