from types import SimpleNamespace

from app.api.chat import build_prompt


def test_build_prompt_includes_chunk_ids():
    chunk = SimpleNamespace(id=42, text="Some clause")
    prompt = build_prompt("What is stated?", [chunk])
    assert "[chunk 42]" in prompt
    assert "What is stated?" in prompt
