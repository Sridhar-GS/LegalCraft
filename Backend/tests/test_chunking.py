from app.services.extractor import chunk_text


def test_chunk_text_basic_split():
    text = "a" * 1500
    chunks = chunk_text(text, chunk_size=1000, overlap=200)
    assert len(chunks) == 2
    assert len(chunks[0]) <= 1000
    assert len(chunks[1]) <= 1000
