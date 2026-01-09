from typing import Sequence

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db import models


def top_chunks_for_query(db: Session, doc_id: int, query: str, limit: int = 5) -> Sequence[models.Chunk]:
    tsquery = func.plainto_tsquery("english", query)
    vector = func.coalesce(models.Chunk.search_vector, func.to_tsvector("english", models.Chunk.text))
    ranked = (
        db.query(models.Chunk)
        .filter(models.Chunk.document_id == doc_id)
        .filter(vector.op("@@")(tsquery))
        .order_by(func.ts_rank_cd(vector, tsquery).desc())
        .limit(limit)
        .all()
    )
    if ranked:
        return ranked
    return (
        db.query(models.Chunk)
        .filter(models.Chunk.document_id == doc_id)
        .order_by(models.Chunk.chunk_index)
        .limit(limit)
        .all()
    )
