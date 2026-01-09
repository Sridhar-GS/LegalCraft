import boto3
import os
from botocore.exceptions import ClientError
from dotenv import load_dotenv

load_dotenv()

def set_cors():
    bucket_name = os.getenv("S3_BUCKET")
    region = os.getenv("S3_REGION")
    aws_id = os.getenv("AWS_ACCESS_KEY_ID")
    aws_secret = os.getenv("AWS_SECRET_ACCESS_KEY")
    allowed_origin = os.getenv("ALLOWED_ORIGINS", "*")

    print(f"Configuring CORS for bucket: {bucket_name}...")
    
    if not all([bucket_name, aws_id, aws_secret]):
        print("ERROR: Missing AWS environment variables.")
        return

    s3 = boto3.client(
        "s3",
        region_name=region,
        aws_access_key_id=aws_id,
        aws_secret_access_key=aws_secret,
    )

    cors_configuration = {
        'CORSRules': [{
            'AllowedHeaders': ['*'],
            'AllowedMethods': ['GET', 'PUT', 'POST', 'HEAD'],
            'AllowedOrigins': [allowed_origin, "http://localhost:5173", "http://127.0.0.1:5173"], 
            'ExposeHeaders': ['ETag'],
            'MaxAgeSeconds': 3000
        }]
    }

    try:
        s3.put_bucket_cors(Bucket=bucket_name, CORSConfiguration=cors_configuration)
        print("Successfully updated CORS configuration.")
    except ClientError as e:
        print(f"Error updating CORS: {e}")

if __name__ == "__main__":
    set_cors()
