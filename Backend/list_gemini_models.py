import google.generativeai as genai
from app.core.config import get_settings

def list_models():
    settings = get_settings()
    genai.configure(api_key=settings.gemini_ai_api_key)
    with open("models.txt", "w", encoding="utf-8") as f:
        f.write("Available models:\n")
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                f.write(m.name + "\n")
    print("Done")

if __name__ == "__main__":
    list_models()
