import sys
import os
from pathlib import Path

# Add current directory to path so we can import app modules
sys.path.append(str(Path(__file__).parent))

import boto3
from sqlalchemy import create_engine, text
from app.core.config import get_settings
import requests

def check_db(settings):
    print(f"Checking Database connection to {settings.database_url}...")
    try:
        engine = create_engine(settings.database_url)
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            print("✅ Database connection successful!")
    except Exception as e:
        print(f"❌ Database connection failed: {e}")

def check_s3(settings):
    print(f"Checking S3 connection to bucket {settings.s3_bucket}...")
    try:
        client = boto3.client(
            "s3",
            region_name=settings.s3_region,
            aws_access_key_id=settings.aws_access_key_id,
            aws_secret_access_key=settings.aws_secret_access_key,
        )
        # Just check if we can list buckets or head the specific bucket
        client.head_bucket(Bucket=settings.s3_bucket)
        print("✅ S3 connection successful (Bucket exists and is accessible)!")
    except Exception as e:
        print(f"❌ S3 connection failed: {e}")

def check_ollama(settings):
    print(f"Checking Ollama connection to {settings.ollama_host}...")
    try:
        # Ollama usually has a root endpoint or /api/tags
        resp = requests.get(f"{settings.ollama_host}/api/tags")
        if resp.status_code == 200:
            print("✅ Ollama connection successful!")
        else:
            print(f"⚠️  Ollama reachable but returned {resp.status_code}")
    except Exception as e:
        print(f"❌ Ollama connection failed: {e}")

def main():
    try:
        settings = get_settings()
        check_db(settings)
        check_s3(settings)
        check_ollama(settings)
    except Exception as e:
        print(f"Failed to load settings: {e}")

if __name__ == "__main__":
    main()
