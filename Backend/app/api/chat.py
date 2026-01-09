from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.core import security
from app.core import ratelimit
from app.core import ollama
from app.db import crud
from app.db.database import get_db
from app.models.chat import ChatRequest
from app.services import search

router = APIRouter()


def build_prompt(question: str, chunks: list) -> str:
    context = "\n\n".join([f"[chunk {c.id}] {c.text}" for c in chunks])
    return (
        "You are a legal assistant. Use the provided document chunks to answer.\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {question}\n"
        "Answer concisely. Cite chunk ids inline like [chunk 12]."
    )


@router.post("/")
async def chat(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user=Depends(security.current_user),
    _: None = Depends(ratelimit.user_or_ip_limiter(limit=30, window_seconds=60, scope="chat")),
) -> StreamingResponse:
    doc = crud.get_document_by_id(db, payload.doc_id)
    if not doc or (doc.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    try:
        chunks = search.top_chunks_for_query(db, payload.doc_id, payload.question, limit=5)
        prompt = build_prompt(payload.question, chunks)
    except Exception as e:
        print(f"Error preparing chat context: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to prepare chat context")

    async def token_stream():
        try:
            from app.core import gemini
            # Gemini non-streaming for now (simpler rate limit management)
            response = gemini.generate_content(prompt)
            # Simulate stream by yielding chunks or just full text
            yield response
        except Exception as e:
            print(f"Chat error: {e}")
            yield f"\n[System Error: {str(e)}]"

    return StreamingResponse(token_stream(), media_type="text/plain")
