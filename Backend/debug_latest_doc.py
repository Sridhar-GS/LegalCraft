import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), ".")))

from app.db.session import SessionLocal
from app.db.models import Document, Chunk

def debug():
    db = SessionLocal()
    doc = db.query(Document).order_by(Document.id.desc()).first()
    if not doc:
        print("No documents found.")
        return

    print(f"ID: {doc.id}")
    print(f"Filename: {doc.filename}")
    print(f"Status: {doc.processing_status}")
    print(f"Summary: {doc.summary_text}")
    print(f"Tags: {doc.clause_tags}")
    
    # Check first chunk to see what text was extracted
    chunk = db.query(Chunk).filter(Chunk.document_id == doc.id).first()
    if chunk:
        print(f"First Chunk Text (100 chars): {chunk.text[:100]}...")
    else:
        print("No chunks found.")

if __name__ == "__main__":
    debug()
