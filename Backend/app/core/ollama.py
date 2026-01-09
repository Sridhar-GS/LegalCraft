import json
import httpx
from typing import AsyncIterator

from app.core.config import get_settings


async def stream_generate(prompt: str, options: dict = None) -> AsyncIterator[str]:
    settings = get_settings()
    url = f"{settings.ollama_host}/api/generate"
    payload = {
        "model": settings.ollama_model, 
        "prompt": prompt,
        "valid_json": False 
    }
    if options:
        if "system" in options:
             payload["system"] = options.pop("system")
        payload["options"] = options
        if options.get("format") == "json":
             payload["format"] = "json"

    print(f"DEBUG PAYLOAD: {json.dumps(payload)}")
    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream("POST", url, json=payload) as resp:
            resp.raise_for_status()
            async for line in resp.aiter_lines():
                if not line:
                    continue
                try:
                    chunk = json.loads(line)
                    content = chunk.get("response", "")
                    if content:
                        yield content
                    if chunk.get("done", False):
                        break
                except json.JSONDecodeError:
                    continue
