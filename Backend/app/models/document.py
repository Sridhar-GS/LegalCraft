from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, model_validator


class DocumentCreate(BaseModel):
    filename: str


class DocumentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    filename: str
    uploaded_at: datetime
    summary_text: str | None = None
    clause_tags: Any | None = None
    processing_status: str = "processing"

    @model_validator(mode="after")
    def _infer_status(self):
        self.processing_status = "complete" if self.summary_text or self.clause_tags else "processing"
        return self
