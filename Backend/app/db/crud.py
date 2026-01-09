from datetime import datetime, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db import models


def get_user_by_email(db: Session, email: str) -> models.User | None:
    return db.query(models.User).filter(models.User.email == email).first()


def create_user(db: Session, email: str, hashed_password: str, role: str = "user") -> models.User:
    user = models.User(email=email, hashed_password=hashed_password, role=role)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user



def get_user_by_id(db: Session, user_id: int) -> models.User | None:
    return db.query(models.User).filter(models.User.id == user_id).first()


def update_user_password(db: Session, user_id: int, hashed_password: str) -> models.User | None:
    user = get_user_by_id(db, user_id)
    if not user:
        return None
    user.hashed_password = hashed_password
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def list_users(db: Session):
    return db.query(models.User).order_by(models.User.created_at.desc()).all()


def list_documents_for_user(db: Session, user_id: int):
    return (
        db.query(models.Document)
        .filter(models.Document.user_id == user_id)
        .order_by(models.Document.uploaded_at.desc())
        .all()
    )


def get_document_by_id(db: Session, doc_id: int) -> models.Document | None:
    return db.query(models.Document).filter(models.Document.id == doc_id).first()


def create_document(
    db: Session,
    *,
    user_id: int,
    filename: str,
    s3_key: str,
    summary_text: str | None = None,
    clause_tags=None,
) -> models.Document:
    doc = models.Document(
        user_id=user_id,
        filename=filename,
        s3_key=s3_key,
        summary_text=summary_text,
        clause_tags=clause_tags,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


def add_chunks(db: Session, document_id: int, chunk_texts: list[str]) -> None:
    for idx, text in enumerate(chunk_texts):
        db.add(
            models.Chunk(
                document_id=document_id,
                chunk_index=idx,
                text=text,
                search_vector=func.to_tsvector("english", text),
            )
        )
    db.commit()


def analytics(db: Session) -> dict:
    total_users = db.query(func.count(models.User.id)).scalar() or 0
    total_documents = db.query(func.count(models.Document.id)).scalar() or 0

    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    docs_last_7d = (
        db.query(func.count(models.Document.id))
        .filter(models.Document.uploaded_at >= seven_days_ago)
        .scalar()
        or 0
    )

    docs_by_user = (
        db.query(models.Document.user_id, func.count(models.Document.id).label("count"))
        .group_by(models.Document.user_id)
        .order_by(func.count(models.Document.id).desc())
        .limit(5)
        .all()
    )

    return {
        "total_users": total_users,
        "total_documents": total_documents,
        "documents_last_7d": docs_last_7d,
        "top_users_by_documents": [{"user_id": uid, "documents": cnt} for uid, cnt in docs_by_user],
    }


def update_document_analysis(
    db: Session, doc_id: int, *, summary_text: str | None = None, clause_tags=None
) -> None:
    doc = db.query(models.Document).filter(models.Document.id == doc_id).first()
    if not doc:
        return
    if summary_text is not None:
        doc.summary_text = summary_text
    if clause_tags is not None:
        doc.clause_tags = clause_tags
    db.add(doc)
    db.commit()
