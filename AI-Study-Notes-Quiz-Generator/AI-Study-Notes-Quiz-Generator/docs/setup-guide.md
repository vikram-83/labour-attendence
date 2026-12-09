# Setup Guide

Prerequisites: **Node.js 18+**, **Python 3.10+**, **MongoDB 6+** (or Docker), and a free **Gemini API key** from https://aistudio.google.com/apikey.

## Option A: Docker (everything at once)
```bash
# 1. put your key in backend-python/.env  ->  GEMINI_API_KEY=...
docker compose up --build
```
Open http://localhost:3000. (Compose overrides `MONGO_URI` and `PYTHON_SERVICE_URL` for the containers.)

## Option B: run each service locally

### 1. MongoDB (port 27017)
```bash
docker run -d --name asn-mongo -p 27017:27017 -v asn_mongo:/data/db mongo:7
# or start your local mongod service
```

### 2. backend-python (port 8000)
```bash
cd backend-python
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # then set GEMINI_API_KEY
uvicorn app.main:app --reload --port 8000
```
Check: http://localhost:8000/api/health (should show `geminiConfigured: true`). Swagger UI: http://localhost:8000/docs

### 3. backend-node (port 5000)
```bash
cd backend-node
npm install
cp .env.example .env              # set JWT_SECRET to a long random string
npm run dev                       # or: npm start
```
Check: http://localhost:5000/api/health

### 4. frontend (port 3000)
The frontend is static. Serve the `frontend` folder with any static server:
```bash
cd frontend
python -m http.server 3000        # or: npx serve -l 3000 .
```
Open http://localhost:3000. If your API is elsewhere, add `<script>window.API_BASE='https://host/api'</script>` before `api.js`.

## Environment variables
| File | Variable | Purpose |
|---|---|---|
| backend-node/.env | `PORT` | default 5000 |
| | `MONGO_URI` | Mongo connection string |
| | `JWT_SECRET`, `JWT_EXPIRES_IN` | token signing |
| | `PYTHON_SERVICE_URL`, `PYTHON_TIMEOUT_MS` | AI service address / timeout |
| | `MAX_FILE_SIZE_MB` | upload limit |
| | `CLIENT_URL` | CORS origin(s), comma separated |
| backend-python/.env | `GEMINI_API_KEY` | **required** |
| | `GEMINI_MODEL` | default `gemini-2.5-flash` |
| | `CHUNK_SIZE`, `MAX_DIRECT_CHARS` | large-document handling |
| | `DEFAULT_NUM_QUESTIONS`, `MAX_FILE_SIZE_MB` | defaults / limits |

## Troubleshooting
- **"Cannot reach the server"**: backend-node isn't running, or CORS: make sure `CLIENT_URL` matches the frontend origin (e.g. `http://localhost:3000`).
- **"AI service is not running"**: start backend-python on port 8000.
- **"GEMINI_API_KEY is not configured"**: set it in `backend-python/.env` and restart uvicorn.
- **"Not enough text"**: the PDF is scanned images; use a PDF with selectable text.
- **Mongo connection refused**: start MongoDB or check `MONGO_URI`.
