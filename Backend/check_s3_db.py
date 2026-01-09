import boto3
from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.db.models import Document
from app.core.config import get_settings

def check_integrity():
    print("=== LegalCraft DB <-> S3 Integrity Check ===")
    settings = get_settings()
    s3 = boto3.client(
        "s3",
        region_name=settings.s3_region,
        aws_access_key_id=settings.aws_access_key_id,
        aws_secret_access_key=settings.aws_secret_access_key,
    )

    # 1. Get all DB Documents
    db = SessionLocal()
    try:
        documents = db.query(Document).all()
        print(f"📚 Database contains {len(documents)} documents.")
    except Exception as e:
        print(f"❌ DB Error: {e}")
        return
    finally:
        db.close()

    if not documents:
        print("✅ No documents in DB to check.")
        return

    # 2. List S3 Objects
    try:
        response = s3.list_objects_v2(Bucket=settings.s3_bucket)
        s3_keys = set()
        if 'Contents' in response:
            s3_keys = {obj['Key'] for obj in response['Contents']}
        print(f"☁️  S3 Bucket '{settings.s3_bucket}' contains {len(s3_keys)} objects.")
    except Exception as e:
        print(f"❌ S3 Error: {e}")
        return

    # 3. Compare
    missing_in_s3 = []
    
    for doc in documents:
        if doc.s3_key not in s3_keys:
            missing_in_s3.append(f"ID: {doc.id} | File: {doc.filename} | Key: {doc.s3_key}")

    if missing_in_s3:
        print("\n❌ CRITICAL: The following DB records are missing their files in S3:")
        for item in missing_in_s3:
            print(f"   - {item}")
    else:
        print("\n✅ All DB documents exist in S3.")

if __name__ == "__main__":
    check_integrity()
