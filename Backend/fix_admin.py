from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import get_settings
from app.db.models import User
from app.core.security import hash_password

def fix_admin():
    settings = get_settings()
    engine = create_engine(settings.database_url)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()

    email = "admin@legalcraft.com"
    password = "legalcraft"
    
    try:
        user = db.query(User).filter(User.email == email).first()
        if user:
            print(f"User {email} found. Updating password...")
            user.hashed_password = hash_password(password)
            user.role = "admin"
        else:
            print(f"User {email} not found. Creating new admin...")
            user = User(
                email=email,
                hashed_password=hash_password(password),
                role="admin",
            )
            db.add(user)
        
        db.commit()
        print(f"✅ Client Admin ({email}) successfully configured with password: {password}")

    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    fix_admin()
