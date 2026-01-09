import io
from types import SimpleNamespace

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_upload_flow_monkeypatch(monkeypatch):
    def fake_create_document(db, user_id, filename, s3_key, summary_text=None, clause_tags=None):
        return SimpleNamespace(id=123, filename=filename)

    def fake_add_chunks(db, document_id, chunk_texts):
        return None

    async def fake_extract_text(path):
        return "hello world"

    def fake_chunk_text(text):
        return [text]

    async def fake_summarize_text(text):
        return "summary"

    def fake_upload_file(path, key):
        return key

    monkeypatch.setattr("app.db.crud.create_document", fake_create_document)
    monkeypatch.setattr("app.db.crud.add_chunks", fake_add_chunks)
    monkeypatch.setattr("app.services.extractor.extract_text", fake_extract_text)
    monkeypatch.setattr("app.services.extractor.chunk_text", fake_chunk_text)
    monkeypatch.setattr("app.services.summarizer.summarize_text", fake_summarize_text)
    monkeypatch.setattr("app.core.storage.upload_file", fake_upload_file)
    monkeypatch.setattr("app.core.security.get_current_user", lambda: SimpleNamespace(id=1, role="user"))

    file_content = io.BytesIO(b"abc")
    resp = client.post(
        "/api/documents/",
        files={"file": ("test.txt", file_content, "text/plain")},
        headers={"Authorization": "Bearer dummy"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["doc_id"] == 123
    assert data["chunks"] == 1
