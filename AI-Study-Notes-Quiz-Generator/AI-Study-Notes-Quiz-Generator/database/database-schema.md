# Database Schema (MongoDB / Mongoose)

Database name: `ai_study_notes`

## `users`
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `name` | String | required, max 80 |
| `email` | String | required, unique, lowercase |
| `password` | String | bcrypt hash, `select: false` |
| `createdAt` / `updatedAt` | Date | timestamps |

## `studysessions` (exact structure required by the project)
```json
{
  "userId": "USER_OBJECT_ID",
  "title": "Introduction to Artificial Intelligence",
  "sourceType": "pdf",
  "originalFileName": "AI_Notes.pdf",
  "summary": "Artificial Intelligence is...",
  "keyConcepts": [{ "title": "Machine Learning", "description": "A subset of AI..." }],
  "questions": [{
    "question": "What is AI?",
    "options": ["Artificial Intelligence", "Internet Access", "Data Storage", "Networking"],
    "correctAnswer": 0,
    "explanation": "AI enables machines to perform intelligent tasks."
  }]
}
```
- `userId` is an ObjectId ref to `users` (indexed).
- `sourceType` is `"pdf"` or `"text"`.
- `options` always has exactly 4 entries; `correctAnswer` is a 0-3 index.
- Timestamps `createdAt` / `updatedAt` are added automatically.

## `quizresults`
| Field | Type | Notes |
|---|---|---|
| `userId` | ObjectId → users | indexed |
| `sessionId` | ObjectId → studysessions | indexed |
| `score` | Number | correct answers (computed server-side) |
| `totalQuestions` | Number | |
| `percentage` | Number | 0-100 |
| `timeTakenSeconds` | Number | |
| `answers[]` | `{questionIndex, selected, correct, isCorrect}` | `selected = -1` if unanswered |

## Relationships
`users 1 ── * studysessions 1 ── * quizresults`. Deleting a session deletes its results; deleting a user deletes everything they own.
