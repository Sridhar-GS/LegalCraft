from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_build_prompt_stream_monkeypatch(monkeypatch):
    # monkeypatch dependencies to isolate streaming
    def fake_get_document_by_id(db, doc_id):
        return SimpleNamespace(id=doc_id, user_id=1)

    def fake_top_chunks_for_query(db, doc_id, query, limit=5):
        return [SimpleNamespace(id=1, text="Clause A"), SimpleNamespace(id=2, text="Clause B")]

    async def fake_stream_generate(prompt: str):
        yield "hello "
        yield "world"

    monkeypatch.setattr("app.db.crud.get_document_by_id", fake_get_document_by_id)
    monkeypatch.setattr("app.services.search.top_chunks_for_query", fake_top_chunks_for_query)
    monkeypatch.setattr("app.core.ollama.stream_generate", fake_stream_generate)

    token = "dummy"
    headers = {"Authorization": f"Bearer {token}"}

    # Override get_current_user to bypass JWT
    monkeypatch.setattr("app.core.security.get_current_user", lambda: SimpleNamespace(id=1, role="user"))

    resp = client.post("/api/chat/", json={"doc_id": 1, "question": "Q"}, headers=headers, stream=True)
    assert resp.status_code == 200
    body = b"".join(resp.iter_content())
    assert b"hello world" in body
