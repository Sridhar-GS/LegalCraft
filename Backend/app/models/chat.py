from pydantic import BaseModel


class ChatRequest(BaseModel):
    doc_id: int
    question: str


class ChatChunk(BaseModel):
    chunk_id: int | None = None
    text: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[ChatChunk] = []
