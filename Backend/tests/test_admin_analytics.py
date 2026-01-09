from types import SimpleNamespace

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_admin_analytics_monkeypatch(monkeypatch):
    def fake_analytics(db):
        return {"total_users": 1, "total_documents": 2, "documents_last_7d": 2, "top_users_by_documents": []}

    monkeypatch.setattr("app.db.crud.analytics", fake_analytics)
    monkeypatch.setattr("app.core.security.get_current_user", lambda: SimpleNamespace(id=1, role="admin"))

    resp = client.get("/api/admin/documents/analytics")
    assert resp.status_code == 200
    data = resp.json()["analytics"]
    assert data["total_users"] == 1
    assert data["total_documents"] == 2
