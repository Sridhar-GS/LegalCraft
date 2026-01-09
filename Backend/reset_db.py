from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.core.config import get_settings

def reset_db():
    print("=== RESETTING DATABASE (DESTRUCTIVE) ===")
    settings = get_settings()
    engine = create_engine(settings.database_url)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()

    try:
        # PostgreSQL specific query to truncate key tables
        # Use DELETE instead of TRUNCATE for SQLite compatibility if needed, 
        # but TRUNCATE is cleaner for Postgres. Assuming Postgres/MySQL compatible.
        # Given we are likely developing on local SQLite or Postgres, we'll try standard DELETEs to be safe.
        
        print("1. Deleting all Chunks...")
        db.execute(text("DELETE FROM chunks;"))
        
        print("2. Deleting all Documents...")
        db.execute(text("DELETE FROM documents;"))
        
        print("3. Deleting all Users (except seed admin later)...")
        db.execute(text("DELETE FROM users;"))
        
        db.commit()
        print("✅ Database cleared successfully.")

    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    reset_db()
