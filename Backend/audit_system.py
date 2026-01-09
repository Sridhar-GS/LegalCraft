import sys
import os
import boto3
from sqlalchemy import create_engine, text
from app.core.config import get_settings
from app.db.models import User, Document
from app.db.database import SessionLocal

def check_system():
    print("=== LegalCraft System Audit ===")
    settings = get_settings()

    # 1. Database Check
    print("\n[1] Database Connection...")
    try:
        db = SessionLocal()
        # Check connection
        db.execute(text("SELECT 1"))
        print("✅ Database connected successfully.")
        
        # Count Users
        user_count = db.query(User).count()
        print(f"   - Users in DB: {user_count}")
        users = db.query(User).limit(5).all()
        for u in users:
            print(f"     - ID: {u.id}, Email: {u.email}, Role: {u.role}")

        # Count Documents
        doc_count = db.query(Document).count()
        print(f"   - Documents in DB: {doc_count}")
        docs = db.query(Document).order_by(Document.uploaded_at.desc()).limit(5).all()
        for d in docs:
            print(f"     - ID: {d.id}, File: {d.filename}, Status: {d.processing_status}")
            
        db.close()
    except Exception as e:
        print(f"❌ Database Error: {e}")

    # 2. S3 / Storage Check
    print("\n[2] Storage (S3) Connection...")
    print(f"   - Bucket: {settings.s3_bucket}")
    print(f"   - Region: {settings.s3_region}")
    
    if "local" in settings.environment.lower() and not settings.aws_access_key_id:
         print("⚠️  Running in LOCAL mode without explicit AWS keys. Assuming MinIO or LocalStack if configured, or expect errors if using real S3.")
    
    try:
        s3 = boto3.client(
            "s3",
            region_name=settings.s3_region,
            aws_access_key_id=settings.aws_access_key_id,
            aws_secret_access_key=settings.aws_secret_access_key,
        )
        # List buckets to verify auth
        response = s3.list_buckets()
        buckets = [b['Name'] for b in response['Buckets']]
        print("✅ S3 Connection Established.")
        if settings.s3_bucket in buckets:
             print(f"✅ Bucket '{settings.s3_bucket}' exists.")
        else:
             print(f"⚠️  Bucket '{settings.s3_bucket}' NOT found in account. Available: {buckets}")
             
    except Exception as e:
        print(f"❌ S3 Connection Failed: {e}")

    print("\n=== Audit Complete ===")

if __name__ == "__main__":
    check_system()
