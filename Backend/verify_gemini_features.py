import requests
import sys

BASE_URL = "http://127.0.0.1:8000/api"
EMAIL = "lawyer_divorce@example.com"
PASSWORD = "password123"

def verify():
    # 1. Login
    print("Logging in...")
    resp = requests.post(f"{BASE_URL}/auth/login", json={"email": EMAIL, "password": PASSWORD})
    if resp.status_code != 200:
        print(f"Login failed: {resp.text}")
        return
    token = resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Get latest doc
    print("Fetching doc list...")
    resp = requests.get(f"{BASE_URL}/documents/", headers=headers)
    docs = resp.json()
    if not docs:
        print("No documents found. Please run simulate_divorce.py first.")
        return
    doc_id = docs[-1]["id"]
    print(f"Using Doc ID: {doc_id}")

    # 3. Test Chat (Gemini)
    print("Testing Chat (Gemini)...")
    payload = {"doc_id": doc_id, "question": "What are the payment terms?"}
    # Note: Chat returns a stream
    resp = requests.post(f"{BASE_URL}/chat/", json=payload, headers=headers, stream=True)
    if resp.status_code == 200:
        print("Chat Response Chunks:")
        full_ans = ""
        for chunk in resp.iter_content(chunk_size=1024):
            if chunk:
                text = chunk.decode("utf-8")
                print(text, end="|")
                full_ans += text
        print("\nChat Verified ✅")
    else:
        print(f"Chat Failed: {resp.status_code} {resp.text}")

    # 4. Test Draft (Gemini)
    print("\nTesting Draft Generation (Gemini)...")
    draft_payload = {
        "doc_type": "Notice of Appearance",
        "variables": {
            "case_number": "24-00123-FD",
            "court": "Circuit Court of Pinellas County",
            "attorney": "Saul Goodman"
        }
    }
    resp = requests.post(f"{BASE_URL}/documents/draft", json=draft_payload, headers=headers)
    if resp.status_code == 200:
        print("Draft Output:")
        print(resp.json().get("draft")[:200] + "...")
        print("Draft Verified ✅")
    else:
        print(f"Draft Failed: {resp.status_code} {resp.text}")

if __name__ == "__main__":
    verify()
