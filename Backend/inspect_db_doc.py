import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent))

from sqlalchemy import create_engine, text
from app.core.config import get_settings
import json

def inspect_doc(doc_id):
    settings = get_settings()
    engine = create_engine(settings.database_url)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT id, summary_text, clause_tags FROM documents WHERE id = :id"), {"id": doc_id})
        row = result.fetchone()
        if row:
            print(f"Document {doc_id}:")
            print(f"Summary: {row.summary_text}")
            print(f"Clause Tags: {row.clause_tags}")
        else:
            print(f"Document {doc_id} not found")

if __name__ == "__main__":
    inspect_doc(23)
