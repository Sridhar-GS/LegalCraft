# LegalCraft

LegalCraft is a comprehensive legal document analysis and management platform. It uses advanced text processing and a local LLM to provide plain-language explanations, clause extraction, and Q&A capabilities for legal documents.

## Technical Workflow

### 1. User Authentication
- **User opens LegalCraft web application.**
- **Registers or logs in** using email and password.
- **System validates credentials.**
- **Secure session token is issued.**
- **User role (User / Admin) is resolved.**

### 2. Dashboard Initialization
- **System loads user-specific dashboard.**
- **Previously uploaded documents are fetched.** Each document shows:
    - Title
    - Upload date
    - Processing status (Processing / Ready)
- **User can upload a new document or open an existing one.**

### 3. Document Upload
- **User selects a legal document** (PDF / DOCX / TXT).
- **File is securely uploaded** to cloud storage.
- **Metadata is recorded** in the system database.
- **Document status is set to Processing.**

### 4. Document Ingestion
- **System extracts raw text** from the uploaded document.
- **Text is cleaned and normalized.**
- **Document is divided into logical sections (chunks).**
- **Each section is stored** with references (page, section name).
- **Search index is generated** for efficient retrieval.
- **Document status is updated to Ready.**

### 5. Automatic Document Understanding
- **System analyzes the document sections.**
- **Legal language is converted** into plain-language explanations.
- **Key legal clauses are identified:**
    - Parties
    - Dates
    - Payment terms
    - Termination conditions
    - Confidentiality clauses
    - Penalties and obligations
- **Potential risks and important highlights are marked.**

### 6. In-Document View
- **User opens a document** from the dashboard.
- **System displays:**
    - Simplified explanation
    - Highlighted clauses
    - Identified risks
- **User can switch** between explanation, chat, and download views.

### 7. Per-Document Question Answering
- **User asks a question** related to the selected document.
- **System searches** only within that document.
- **Most relevant sections are selected.**
- **Answer is generated** strictly from document content.
- **Response is streamed progressively** to the user.
- **Citations indicate** where the answer came from.

### 8. Document Summary & Download
- **System generates a concise summary** of the document.
- **Key clauses and risks are included.**
- **A readable report is prepared.**
- **User can download** the explanation as a formatted document (PDF).

### 9. Document Drafting (Optional)
- **User selects a document type** (NDA, Agreement, Notice).
- **System provides a standard template.**
- **User fills in required details.**
- **Draft document is generated** for review and download.

### 10. Admin Oversight
- **Admin monitors system usage.**
- **Admin can view user activity** and document metadata.
- **Admin manages errors** and system health.
- **Document content remains private** unless explicitly permitted.

### 11. Security & Compliance
- **Each document is accessible only by its owner.**
- **All access is authenticated and logged.**
- **Files are stored securely** and accessed temporarily.
- **The system provides assistance only**, not legal advice.

---

## Tech Stack by Workflow Stage

### 1. User Interface (Access Layer)
*Purpose: User interaction, document upload, chat, downloads*
- **React.js**: UI framework
- **Tailwind CSS**: Styling and layout
- **Browser APIs**: File selection, streaming response rendering

### 2. Authentication & Authorization
*Purpose: Secure user identity and role management*
- **FastAPI**: Authentication endpoints
- **JWT**: Stateless session handling
- **bcrypt**: Password hashing
- **PostgreSQL**: User records

### 3. API & Application Layer
*Purpose: Central business logic and request handling*
- **FastAPI**: REST APIs
- **Uvicorn / Gunicorn**: ASGI server
- **Nginx**: Reverse proxy and HTTPS

### 4. Document Upload & Storage
*Purpose: Secure and scalable file storage*
- **AWS S3 (Public Bucket)**: Document storage
- **Presigned URLs**: Secure direct upload/download
- **IAM Role**: Access control

### 5. Document Ingestion & Processing
*Purpose: Convert raw files into searchable text*
- **Python services**: Orchestration
- **PDF/DOCX parsing libraries**: Text extraction
- **Custom chunking logic**: Section-based splitting

### 6. Search & Retrieval (Core Intelligence)
*Purpose: Find relevant content inside documents*
- **PostgreSQL Full-Text Search**: TSVECTOR + GIN index
- **BM25 ranking**: Keyword-based relevance
- **No vector embeddings needed** (Fast, deterministic, no hallucination)

### 7. Language Model Inference
*Purpose: Understanding, explanation, and Q&A*
- **Ollama**: Local LLM runtime
- **Mistral 7B (quantized)**: Language model running locally (Data privacy)

### 8. Streaming Response System
*Purpose: Real-time chat experience*
- **FastAPI StreamingResponse**: HTTP chunked transfer
- **React stream reader**: Incremental token delivery, live typing effect

### 9. Summary & Report Generation
*Purpose: Generate human-readable outputs*
- **Python report generators**: For summaries and clause listings
- **PDF generation library**: Downloadable reports

### 10. Database & Metadata Management
*Purpose: Persist system state and document intelligence*
- **PostgreSQL**: Main database
- **SQLAlchemy / ORM**: Data access
- **JSON fields**: Flexible storage for chunks/clauses

### 11. Admin & Monitoring
*Purpose: Oversight and maintenance*
- **FastAPI admin endpoints**: System management
- **System logs**: journald / Nginx logs

### 12. Deployment & Infrastructure
*Purpose: Reliable hosting and access*
- **AWS EC2**: Backend hosting (Ubuntu 22.04)
- **systemd**: Service management
- **AWS S3 + CloudFront**: Frontend hosting
- **Nginx + Certbot**: HTTPS security

---

## Developer Guide

### Quick start (development)
- **Backend**: 
  - Create venv
  - `pip install -r Backend/requirements.txt`
  - Set env vars (copy `.env.example`)
  - Run `uvicorn app.main:app --reload` from `Backend/`
- **Frontend**: 
  - `npm install` in `Frontend/`
  - `npm run dev`
- **LLM (Ollama + Mistral)**: 
  - `docker compose up -d db ollama` to start Postgres and Ollama
  - First time: `docker compose exec ollama ollama pull mistral`
  - Backend expects `OLLAMA_HOST=http://localhost:11434` and `OLLAMA_MODEL=mistral`
- **OCR (Scanned Images)**:
  - Install **Tesseract** locally (e.g., [Windows Installer](https://github.com/UB-Mannheim/tesseract/wiki)).
  - Ensure `tesseract` is in your system PATH.
  - The backend will automatically fall back to OCR if a PDF contains too little extractable text.

### API notes (current state)
- **Auth**: `/api/auth/signup`, `/api/auth/login` issue JWT; `/api/auth/me` returns current user.
- **Documents**: list/get/delete wired; upload stores doc, chunks, summary.
- **Chat**: streams text tokens from Ollama using BM25-ranked chunks.
- **Admin**: user/doc listings active.

### Migrations
- Alembic configured in `Backend/alembic`.
- Run `alembic upgrade head` from `Backend/` with `DATABASE_URL` set.

## Production deployment (outline)
- **EC2 host**: Clone repo to `/opt/legalcraft`. Install Python 3.11+, Docker, Nginx.
- **Backend service**: Systemd unit file provided in `deployment/scripts/`.
- **Nginx**: Config provided in `deployment/nginx/`. Handles HTTPS and reverse proxy.
- **Frontend**: Build with `npm run build`, sync `dist/` to S3, serve via CloudFront.
