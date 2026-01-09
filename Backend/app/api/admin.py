from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core import security
from app.core import ratelimit
from app.db import crud
from app.db.database import get_db
from app.models.user import UserRead
from app.services import search
from app.core import ollama
from app.api.chat import build_prompt
from app.models.chat import ChatChunk, ChatResponse

router = APIRouter()


def require_admin(user) -> None:
    if getattr(user, "role", None) != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin only")


@router.get("/users", response_model=list[UserRead])
async def list_users(current_user=Depends(security.current_user), db: Session = Depends(get_db)):
    require_admin(current_user)
    return crud.list_users(db)


@router.get("/users/{user_id}/documents")
async def list_user_documents(
    user_id: int, current_user=Depends(security.current_user), db: Session = Depends(get_db)
):
    require_admin(current_user)
    return {"user_id": user_id, "documents": crud.list_documents_for_user(db, user_id)}


@router.get("/documents/analytics")
async def documents_analytics(current_user=Depends(security.current_user), db: Session = Depends(get_db)) -> dict:
    require_admin(current_user)
    return {"analytics": crud.analytics(db)}


class AdminChatRequest(BaseModel):
    question: str


@router.post("/documents/{doc_id}/chat", response_model=ChatResponse)
async def admin_chat(
    doc_id: int,
    payload: AdminChatRequest,
    current_user=Depends(security.current_user),
    db: Session = Depends(get_db),
    _: None = Depends(ratelimit.user_or_ip_limiter(limit=60, window_seconds=60, scope="admin_chat")),
) -> ChatResponse:
    require_admin(current_user)
    doc = crud.get_document_by_id(db, doc_id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    chunks = search.top_chunks_for_query(db, doc_id, payload.question, limit=5)
    prompt = build_prompt(payload.question, chunks)

    
    # Use Gemini
    from app.core import gemini
    try:
        answer = gemini.generate_content(prompt)
    except Exception as e:
        answer = f"Error generating answer: {e}"

    sources = [ChatChunk(chunk_id=c.id, text=c.text) for c in chunks]
    return ChatResponse(answer=answer, sources=sources)
