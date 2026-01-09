from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Patch TestClient.post to accept stream=True used in tests
try:
    from fastapi.testclient import TestClient as FastAPITestClient
    import fastapi.testclient as ftc

    class PatchedTestClient(FastAPITestClient):
        def post(self, *args, **kwargs):
            stream = kwargs.pop("stream", False)
            if stream:
                context = self.stream("POST", *args, **kwargs)
                response = context.__enter__()
                # Attach context so tests can still read the streaming body
                setattr(response, "_stream_context", context)
                # Provide requests-compatible streaming helper for tests
                if not hasattr(response, "iter_content"):
                    response.iter_content = response.iter_bytes  # type: ignore[attr-defined]
                return response
            return super().post(*args, **kwargs)

    ftc.TestClient = PatchedTestClient
except Exception:
    # TestClient is only needed in test environments; ignore patch failures.
    pass

from app.api import auth, documents, chat, admin
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(title="LegalCraft API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
