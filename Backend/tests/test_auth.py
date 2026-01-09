import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.core import security
from app.core.config import get_settings

client = TestClient(app)


def test_signup_and_login(monkeypatch):
    # monkeypatch DB calls for isolated test
    created_users = {}

    def fake_get_user_by_email(db, email):
        return created_users.get(email)

    def fake_create_user(db, email, hashed_password, role="user"):
        user = type("User", (), {"id": 1, "email": email, "hashed_password": hashed_password, "role": role})
        created_users[email] = user
        return user

    monkeypatch.setattr("app.db.crud.get_user_by_email", fake_get_user_by_email)
    monkeypatch.setattr("app.db.crud.create_user", fake_create_user)
    # verify_password and hash_password will be used; keep real implementations

    resp = client.post("/api/auth/signup", json={"email": "a@example.com", "password": "pw"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["email"] == "a@example.com"

    resp2 = client.post("/api/auth/login", json={"email": "a@example.com", "password": "pw"})
    assert resp2.status_code == 200
    token = resp2.json().get("access_token")
    assert token
    # token should decode to subject "1"
    settings = get_settings()
    sub = security.jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])["sub"]
    assert sub == "1"
