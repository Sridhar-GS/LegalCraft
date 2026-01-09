import boto3
from botocore.exceptions import BotoCoreError, ClientError

from app.core.config import get_settings


def get_s3_client():
    settings = get_settings()
    return boto3.client(
        "s3",
        region_name=settings.s3_region,
        aws_access_key_id=settings.aws_access_key_id,
        aws_secret_access_key=settings.aws_secret_access_key,
    )


def upload_file(file_path: str, key: str) -> str:
    settings = get_settings()
    client = get_s3_client()
    try:
        client.upload_file(file_path, settings.s3_bucket, key)
    except (BotoCoreError, ClientError) as exc:
        raise RuntimeError(f"Failed to upload to S3: {exc}") from exc
    return key


def presign_upload(key: str, expires_seconds: int = 900, content_type: str | None = None) -> dict:
    settings = get_settings()
    client = get_s3_client()
    fields = {"Content-Type": content_type} if content_type else None
    conditions = [["content-length-range", 1, settings.upload_max_mb * 1024 * 1024]]
    try:
        return client.generate_presigned_post(
            Bucket=settings.s3_bucket,
            Key=key,
            ExpiresIn=expires_seconds,
            Fields=fields,
            Conditions=conditions if fields is None else conditions + [{"Content-Type": content_type}],
        )
    except (BotoCoreError, ClientError) as exc:
        raise RuntimeError(f"Failed to presign upload: {exc}") from exc


def presign_download(key: str, expires_seconds: int = 900) -> str:
    settings = get_settings()
    client = get_s3_client()
    try:
        return client.generate_presigned_url(
            "get_object", Params={"Bucket": settings.s3_bucket, "Key": key}, ExpiresIn=expires_seconds
        )
    except (BotoCoreError, ClientError) as exc:
        raise RuntimeError(f"Failed to presign download: {exc}") from exc


def download_to_path(key: str, dest_path: str) -> None:
    settings = get_settings()
    client = get_s3_client()
    try:
        client.download_file(settings.s3_bucket, key, dest_path)
    except (BotoCoreError, ClientError) as exc:
        raise RuntimeError(f"Failed to download from S3: {exc}") from exc
