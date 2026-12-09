# AI Study Notes & Quiz Generator

Upload a PDF or paste text and get **structured study notes** (summary + key concepts) and an **interactive multiple-choice quiz** powered by Google Gemini (`gemini-2.5-flash`).

| Layer | Tech |
|---|---|
| Frontend | HTML5, CSS3, Vanilla ES6+ JS |
| API gateway | Node.js, Express, MongoDB (Mongoose), JWT, multer, axios |
| AI microservice | Python, FastAPI, PyMuPDF, google-genai, Pydantic |

## Quick start
```bash
# 1. add your Gemini key
echo "GEMINI_API_KEY=your_key" > backend-python/.env
# 2. run everything
docker compose up --build
# 3. open http://localhost:3000
```
Manual setup (MongoDB, port 8000, port 5000, frontend) is in [docs/setup-guide.md](docs/setup-guide.md).

## Features
- Register / log in (JWT, bcrypt)
- Drag-and-drop PDF upload or raw text input
- Summary, key concept cards, download notes (.md) and print
- Interactive quiz with instant feedback and explanations; server-verified score
- History of study sets and quiz attempts, profile and stats

## Docs
[Architecture](docs/architecture.md) · [API](docs/api-documentation.md) · [Setup](docs/setup-guide.md) · [DB schema](database/database-schema.md)
