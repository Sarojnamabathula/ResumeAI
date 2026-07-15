# ResumeAI – Intelligent Resume Parser & ATS Analyzer

ResumeAI is a production-grade, enterprise-ready AI Resume Parser & ATS Analyzer. Leveraging advanced Natural Language Processing (NLP), layout-aware Optical Character Recognition (OCR), and IBM watsonx.ai Granite models, the platform parses resumes, generates detailed ATS ratings, matches candidate profiles against Job Descriptions, ranks candidates, and generates mock interview question lists.

---
Codtech Inter ID:- CT-3325
---

## Key Features

- **Robust Resume Uploading & Layout OCR:** Supports batch uploading of PDF, DOCX, DOC, and scanned image resumes. Employs PyMuPDF, pdfplumber, and EasyOCR with automatic digital text vs. image-scans detection.
- **Granite Model Semantic Parser:** Parses unstructured texts into deeply nested taxonomies using IBM Granite foundational models. Extracts personal info, educational achievements, work experience timelines, and projects.
- **ATS Rating & STAR Feedback:** Scoring algorithm rating formatting, skill density, contact details, action-verbs, and STAR formatting metrics. Returns a score out of 100 with comprehensive feedback.
- **Compatibility Ranking Matrix:** Compares candidates to Job Descriptions. Uses sentence-transformers semantic matching to output ranked candidate lists with comparative insights (e.g. why Candidate A ranks above Candidate B).
- **AI Interview Panel Generator:** Builds custom interview guides containing Technical, Coding, Behavioral, System Design, and HR questions based on the candidate's skills and the targeted role.
- **AI Chat Assistant (WebSocket):** RAG career advisory chat that streams tokens to answer questions such as "Am I ready for Google?" or "What are my weak skills?".
- **Resume Exporter:** Compiles parsed profiles into responsive HTML/CSS sheets or professional LaTeX code.

---

## Tech Stack

- **Frontend:** Next.js (TypeScript, React 18, Tailwind CSS, Framer Motion, Recharts, TanStack React Query)
- **Backend:** Python (FastAPI, Async ASGI server, WebSockets, SQLAlchemy, PyMongo/Motor)
- **Databases:** PostgreSQL (Relational structure logs), MongoDB (JSON CV schemas), Redis (Caches & websockets)
- **AI Modules:** IBM watsonx.ai (`ibm/granite-13b-chat-v2`), Hugging Face `sentence-transformers/all-MiniLM-L6-v2`, `spaCy` NER
- **OCR/Doc Parsers:** `pdfplumber`, `PyMuPDF` (`fitz`), `python-docx`, `EasyOCR` / `pytesseract`

---

## System Architecture

```
                  [ Next.js Client Portal (Port 3000) ]
                                |
                   (REST API Requests / WebSockets)
                                |
                  [ FastAPI Web Application (Port 8000) ]
                                |
        +-----------------------+-----------------------+
        |                       |                       |
   [ SQLite / Postgres ]     [ MongoDB ]            [ Redis ]
   (Metadata & Accounts)   (CV Taxonomies)    (Websockets & Cache)
        |
   [ Document OCR Pipeline ] (pdfplumber, PyMuPDF, EasyOCR)
        |
   [ AI Semantic Engines ] (watsonx.ai Granite, sentence-transformers)
```

---

## Getting Started

### Prerequisites
- Node.js (v18.x or higher)
- Python (v3.10 or higher)
- PostgreSQL, MongoDB, and Redis servers (or use Docker)

---

### Method A: Running with Docker Compose (Recommended)

1. Clone the repository and navigate to the project directory:
   ```bash
   cd Codtech
   ```
2. Create your `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
3. Boot up the entire enterprise suite:
   ```bash
   docker-compose up --build
   ```
4. Access the applications:
   - **Frontend portal:** `http://localhost:3000`
   - **Backend API Docs:** `http://localhost:8000/docs`

---

### Method B: Manual Developer Running

#### 1. Setup Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   python -m spacy download en_core_web_sm
   ```
4. Setup environment variables by copying `.env.example` as `.env` and fill in database credentials.
5. Start the FastAPI ASGI server:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

#### 2. Setup Frontend
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm node modules:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to: `http://localhost:3000`

---

## API Endpoints Reference

### Authentication Routing (`/api/v1/auth`)
- `POST /register`: Create user account.
- `POST /token`: Retrieve JWT token.
- `GET /me`: Query authenticated user profile.

### Resume Routing (`/api/v1/resumes`)
- `POST /upload`: Batch upload file lists. Runs extraction tasks asynchronously.
- `GET /`: Retrieve CV catalog list.
- `GET /{id}`: Fetch detailed metadata and MongoDB parsed JSON taxonomy.
- `POST /{id}/export`: Exports parsed CVs into LaTeX markup or responsive HTML prints.
- `DELETE /{id}`: Deletes file metadata and MongoDB records.

### Job Description Alignment (`/api/v1/jobs`)
- `POST /`: Create custom Job Description.
- `GET /`: Retrieve active job positions.
- `POST /{id}/match/{resume_id}`: Match a candidate to a specific Job Description.
- `POST /{id}/rank`: Score multiple candidates and generate comparative AI analysis text.
- `POST /interview-questions`: Generates interview panel cards.

### Websocket Assistant Chat (`/api/v1/chat/ws`)
- WebSocket connection handler streaming real-time interactive resume chat responses.
