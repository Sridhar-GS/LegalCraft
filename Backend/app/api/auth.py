from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core import security
from app.core import ratelimit
from app.db import crud
from app.db.database import get_db
from app.models.user import UserCreate, UserRead
from pydantic import BaseModel

router = APIRouter()


def _serialize_user(user: object) -> UserRead:
    return UserRead.model_validate(
        {
            "id": getattr(user, "id"),
            "email": getattr(user, "email"),
            "role": getattr(user, "role", "user"),
        }
    )


@router.post("/signup", response_model=UserRead)
async def signup(
    payload: UserCreate,
    db: Session = Depends(get_db),
    _: None = Depends(ratelimit.ip_limiter(limit=10, window_seconds=60, scope="auth")),
):
    existing = crud.get_user_by_email(db, payload.email)
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
    hashed = security.hash_password(payload.password)
    user = crud.create_user(db, email=payload.email, hashed_password=hashed)
    return _serialize_user(user)


@router.post("/login")
async def login(
    payload: UserCreate,
    db: Session = Depends(get_db),
    _: None = Depends(ratelimit.ip_limiter(limit=20, window_seconds=60, scope="auth")),
) -> dict:
    user = crud.get_user_by_email(db, payload.email)
    if not user or not security.verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = security.create_access_token(str(user.id))
    user_data = _serialize_user(user)
    return {"access_token": token, "token_type": "bearer", "user": user_data}


@router.get("/me", response_model=UserRead)
async def me(current_user=Depends(security.current_user)):
    return current_user


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str


@router.post("/change-password")
async def change_password(
    payload: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user=Depends(security.current_user),
):
    if not security.verify_password(payload.old_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Incorrect old password"
        )
    
    hashed = security.hash_password(payload.new_password)
    crud.update_user_password(db, current_user.id, hashed)
    return {"message": "Password updated successfully"}
