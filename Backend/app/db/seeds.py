from app.db.database import SessionLocal
from app.db import crud
from app.core import security


def seed_admin(email: str, password: str) -> None:
    db = SessionLocal()
    try:
        existing = crud.get_user_by_email(db, email)
        if existing:
            return
        hashed = security.hash_password(password)
        crud.create_user(db, email=email, hashed_password=hashed, role="admin")
    finally:
        db.close()
