import shutil
import tempfile
import asyncio
from pathlib import Path
import logging

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core import security
from app.core import ratelimit
from app.core.config import get_settings
from app.core import storage
from app.db import crud
from app.db.database import get_db
from app.models.document import DocumentRead
from app.services import extractor, summarizer
from app.db.database import SessionLocal

router = APIRouter()


ALLOWED_EXTS = {".pdf", ".doc", ".docx", ".txt"}
ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
}
settings = get_settings()
logger = logging.getLogger(__name__)


class PresignedProcessRequest(BaseModel):
    key: str
    filename: str





@router.post("/presign-upload")
async def presign_upload(
    filename: str,
    content_type: str | None = None,
    current_user=Depends(security.current_user),
) -> dict:
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type")
    if content_type and content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported content type")
    key = f"{current_user.email}/{filename}"
    try:
        presigned = storage.presign_upload(key, content_type=content_type)
    except RuntimeError as exc:
        logger.warning("Presign upload failed", extra={"error": str(exc)})
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Failed to create presigned upload") from exc
    return {"key": key, "presigned": presigned}


@router.get("/{doc_id}/presign-download")
async def presign_download(doc_id: int, current_user=Depends(security.current_user), db: Session = Depends(get_db)) -> dict:
    doc = crud.get_document_by_id(db, doc_id)
    if not doc or (doc.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    try:
        url = storage.presign_download(doc.s3_key)
    except RuntimeError as exc:
        logger.warning("Presign download failed", extra={"error": str(exc), "doc_id": doc_id})
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Failed to create presigned download") from exc
    return {"url": url}


@router.post("/process-presigned")
async def process_presigned(payload: PresignedProcessRequest, db: Session = Depends(get_db), current_user=Depends(security.current_user)) -> dict:
    if not payload.key.startswith(f"{current_user.email}/") and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Key does not belong to user")
    ext = Path(payload.filename).suffix.lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type")

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        tmp_path = Path(tmp.name)

    try:
        try:
            storage.download_to_path(payload.key, str(tmp_path))
        except RuntimeError as exc:
            logger.warning("Download from S3 failed", extra={"error": str(exc)})
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Failed to fetch file") from exc

        return await _process_local_file(tmp_path, payload.filename, payload.key, db, current_user.id)
    finally:
        try:
            tmp_path.unlink(missing_ok=True)
        except Exception:
            pass


async def _process_local_file(tmp_path: Path, filename: str, s3_key: str, db: Session, user_id: int) -> dict:
    text = await extractor.extract_text(tmp_path)
    if not text.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty document")

    chunks = extractor.chunk_text(text)

    doc = crud.create_document(
        db,
        user_id=user_id,
        filename=filename,
        s3_key=s3_key,
        summary_text=None,
        clause_tags=None,
    )
    crud.add_chunks(db, doc.id, chunks)

    async def process_doc(doc_id: int, full_text: str):
        try:
            summary = await summarizer.summarize_text(full_text[:6000]) if full_text else None
            clause_tags = None
            if full_text:
                try:
                    clause_tags = await summarizer.extract_clause_tags(full_text)
                except Exception:
                    clause_tags = None
                    logger.warning("Clause tag extraction failed", extra={"doc_id": doc_id})
            session = SessionLocal()
            try:
                crud.update_document_analysis(session, doc_id, summary_text=summary, clause_tags=clause_tags)
            finally:
                session.close()
        except Exception as exc:  # pragma: no cover
            logger.warning("Background doc processing failed", exc_info=exc, extra={"doc_id": doc_id})

    asyncio.create_task(process_doc(doc.id, text))
    return {"doc_id": doc.id, "filename": doc.filename, "chunks": len(chunks)}





@router.post("/")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(security.current_user),
) -> dict:
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type")

    if file.content_type and file.content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported content type")

    max_bytes = settings.upload_max_mb * 1024 * 1024
    written = 0
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        while True:
            chunk = file.file.read(1024 * 1024)
            if not chunk:
                break
            written += len(chunk)
            if written > max_bytes:
                tmp_path = Path(tmp.name)
                tmp_path.unlink(missing_ok=True)
                raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="File too large")
            tmp.write(chunk)
        tmp_path = Path(tmp.name)

    try:
        s3_key = f"{current_user.email}/{file.filename}"
        try:
            storage.upload_file(str(tmp_path), s3_key)
        except RuntimeError as exc:
            logger.warning("S3 upload failed", extra={"error": str(exc)})
            raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Failed to store file") from exc

        return await _process_local_file(tmp_path, file.filename, s3_key, db, current_user.id)
    finally:
        try:
            tmp_path.unlink(missing_ok=True)
        except Exception:
            pass


@router.get("/", response_model=list[DocumentRead])
async def list_documents(db: Session = Depends(get_db), current_user=Depends(security.current_user)):
    docs = crud.list_documents_for_user(db, current_user.id)
    return docs


@router.get("/{doc_id}", response_model=DocumentRead)
async def get_document(doc_id: int, db: Session = Depends(get_db), current_user=Depends(security.current_user)):
    doc = crud.get_document_by_id(db, doc_id)
    if not doc or (doc.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return doc


@router.get("/{doc_id}/status")
async def document_status(doc_id: int, db: Session = Depends(get_db), current_user=Depends(security.current_user)) -> dict:
    doc = crud.get_document_by_id(db, doc_id)
    if not doc or (doc.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return {
        "doc_id": doc.id,
        "summary_ready": bool(doc.summary_text),
        "clause_tags_ready": bool(doc.clause_tags),
        "status": "complete" if doc.summary_text or doc.clause_tags else "processing",
    }


@router.delete("/{doc_id}")
async def delete_document(doc_id: int, db: Session = Depends(get_db), current_user=Depends(security.current_user)) -> dict:
    doc = crud.get_document_by_id(db, doc_id)
    if not doc or doc.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"deleted": doc_id}


@router.get("/{doc_id}/summary")
async def get_summary(doc_id: int, db: Session = Depends(get_db), current_user=Depends(security.current_user)) -> dict:
    doc = crud.get_document_by_id(db, doc_id)
    if not doc or (doc.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return {"doc_id": doc_id, "summary": doc.summary_text}


class DraftRequest(BaseModel):
    doc_type: str
    variables: dict


@router.post("/draft")
async def generate_draft(
    payload: DraftRequest,
    current_user=Depends(security.current_user),
    _: None = Depends(ratelimit.user_or_ip_limiter(limit=10, window_seconds=60, scope="draft")),
) -> dict:
    # Use Gemini
    try:
        from app.core import gemini
        prompt = (
            f"You are an expert lawyer. Draft a legal document of type '{payload.doc_type}'.\n"
            f"Use the following details/variables:\n{payload.variables}\n\n"
            "Ensure the tone is professional, legally sound, and formatted clearly in markdown."
        )
        draft_text = gemini.generate_content(prompt)
        return {"draft": draft_text}
    except Exception as e:
        logger.error("Draft generation failed", exc_info=e)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to generate draft: {str(e)}")
