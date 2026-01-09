import google.generativeai as genai
from app.core.config import get_settings

def generate_content(prompt: str, system_instruction: str = None) -> str:
    settings = get_settings()
    if not settings.gemini_ai_api_key:
        raise ValueError("GEMINI_AI_API_KEY is not set")
    
    genai.configure(api_key=settings.gemini_ai_api_key)
    
    # Use a model that supports system instructions if possible, else prepend
    model_name = "gemini-flash-latest" 
    
    # Note: google-generativeai v0.3+ supports system_instruction in GenerativeModel
    if system_instruction:
        model = genai.GenerativeModel(model_name, system_instruction=system_instruction)
    else:
        model = genai.GenerativeModel(model_name)

    response = model.generate_content(prompt)
    if response and response.text:
        return response.text
    return ""
