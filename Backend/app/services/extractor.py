from pathlib import Path
from typing import List
import io
import logging

import fitz  # PyMuPDF
from docx import Document as DocxDocument
import pytesseract
from PIL import Image

logger = logging.getLogger(__name__)

async def extract_text(file_path: Path) -> str:
    suffix = file_path.suffix.lower()
    if suffix in {".pdf"}:
        return _extract_pdf(file_path)
    if suffix in {".doc", ".docx"}:
        return _extract_docx(file_path)
    
    # Try text, if fail (binary/image masquerading as text), try OCR? 
    # Usually text files are just read. For images, we can add support later if needed.
    return file_path.read_text(encoding="utf-8", errors="ignore")


def _extract_pdf(file_path: Path) -> str:
    text_content = []
    with fitz.open(file_path) as doc:
        for page in doc:
            text = page.get_text()
            # Heuristic: If page text is very sparse, it might be scanned.
            # A completely scanned page often has 0 text chars.
            if len(text.strip()) < 10: 
                # Attempt OCR on this page
                try:
                    logger.info("Accessing page %s for OCR", page.number)
                    pix = page.get_pixmap()
                    img_data = pix.tobytes("png")
                    image = Image.open(io.BytesIO(img_data))
                    ocr_text = pytesseract.image_to_string(image)
                    text_content.append(ocr_text)
                except Exception as e:
                    logger.warning("OCR failed for page %s: %s", page.number, e)
                    # Fallback to whatever little text there was, or empty string
                    text_content.append(text)
            else:
                text_content.append(text)
                
    return "\n".join(text_content)


def _extract_docx(file_path: Path) -> str:
    doc = DocxDocument(file_path)
    paras = [p.text for p in doc.paragraphs if p.text]
    return "\n".join(paras)


def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
    chunks: List[str] = []
    start = 0
    length = len(text)
    while start < length:
        end = min(start + chunk_size, length)
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end == length:
            break
        start = end - overlap
    return chunks
