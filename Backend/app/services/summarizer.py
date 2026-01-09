import json
from typing import Any
from app.core import ollama
from app.core.config import get_settings


async def summarize_text(text: str) -> str:
    if get_settings().mock_llm:
        return "MOCK SUMMARY: This is a generated summary for testing."
    
    system = "Summarize this legal document concisely, highlighting key obligations and risks."
    # Use Gemini
    try:
        print("🔥🔥🔥 GEMINI SUMMARIZER EXECUTING", flush=True)
        from app.core import gemini
        return gemini.generate_content(text, system_instruction=system)
    except Exception as e:
        return f"Error gathering summary: {str(e)}"


async def extract_clause_tags(text: str) -> dict[str, Any]:
    if get_settings().mock_llm:
        return {
            "case_details": "Case No. 24-00123-FD, Pinellas County Circuit Court",
            "parties": ["Jane Doe (Petitioner)", "John Doe (Respondent)"],
            "citations": ["Florida Statutes Chapter 61"],
            "dates": "Judgment: Jan 15, 2024; Alimony: Feb 1, 2024 - Jan 31, 2026",
            "payment_terms": "$1,000/month rehabilitative alimony for 24 months",
            "termination": "N/A (Final Judgment)",
            "confidentiality": "None specified",
            "governing_law": "Florida",
            "risky_terms": [],
            "tags": ["Divorce", "Family Law"]
        }
    sample = text[:6000]
    system = (
        "Analyze the provided legal document and extract the following details in valid JSON format only:\n"
        "{\n"
        '  "case_details": "Case Number, Court Name, Year",\n'
        '  "parties": ["Petitioner/Plaintiff", "Respondent/Defendant"],\n'
        '  "citations": ["Act Name Section X", "Statute Y"],\n'
        '  "dates": "Effective Date, Expiration Date, Hearing Date",\n'
        '  "payment_terms": "Summary of payment terms (if any)",\n'
        '  "termination": "Summary of termination conditions (if any)",\n'
        '  "confidentiality": "Summary of confidentiality obligations",\n'
        '  "governing_law": "Jurisdiction / Applicable Law",\n'
        '  "risky_terms": ["Risk 1", "Risk 2"],\n'
        '  "tags": ["Tag1", "Tag2"]\n'
        "}\n\n"
        "### EXAMPLE:\n"
        "Input: '...agreement between John Smith and Jane Doe signed on Jan 1, 2023...'\n"
        "Output: { \"parties\": [\"John Smith\", \"Jane Doe\"], \"dates\": \"Jan 1, 2023\", ... }\n\n"
        "### YOUR TASK:\n"
        "Analyze the following document and output ONLY the JSON.\n"
        "Ensure keys are exactly as above. 'tags' should be a list of classifications (e.g., NDA, Employment, High Risk).\n"
        "Do not include any markdown or phrases like 'Here is the JSON'."
    )
    
    # Use Gemini
    try:
        from app.core import gemini
        raw = gemini.generate_content(sample, system_instruction=system)
    except Exception as e:
        # Fallback to empty JSON-like str to safely fail in parsing
        raw = "{}"

    # Attempt to clean markdown
    clean = raw
    if "```json" in clean:
        clean = clean.split("```json")[1].split("```")[0].strip()
    elif "```" in clean:
         clean = clean.split("```")[1].split("```")[0].strip()

    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        # Fallback: simple tag extraction
        parts = [p.strip() for p in raw.replace("\n", ",").split(",") if p.strip()]
        return {"tags": parts}



