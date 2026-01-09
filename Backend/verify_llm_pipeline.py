import requests
import time
import sys
import random
import string

BASE_URL = "http://127.0.0.1:8000/api"

def generate_random_string(length=8):
    letters = string.ascii_lowercase
    return ''.join(random.choice(letters) for i in range(length))

def run_verification():
    print("=== STARTING LLM PIPELINE VERIFICATION ===")
    
    # 1. AUTH: SIGNUP/LOGIN
    print("\n[1] Authenticating...")
    random_str = generate_random_string()
    email = f"verifier_{random_str}@example.com"
    password = "password123"
    
    token = None
    try:
        # Signup
        requests.post(f"{BASE_URL}/auth/signup", json={"email": email, "password": password})
        # Login
        resp = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
        if resp.status_code == 200:
            token = resp.json().get("access_token")
            print(f"✅ Authenticated as {email}")
        else:
            print(f"❌ Login failed: {resp.text}")
            return
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        return

    headers = {"Authorization": f"Bearer {token}"}

    # 2. DOCUMENT: UPLOAD
    print("\n[2] Uploading Test Document...")
    doc_id = None
    dummy_text = (
        "EMPLOYMENT AGREEMENT\n\n"
        "This Employment Agreement (the 'Agreement') is made effective as of January 1, 2024, by and between "
        "TechCorp Inc. ('Employer') and John Doe ('Employee').\n\n"
        "1. Position: Employee shall serve as Senior Engineer.\n"
        "2. Compensation: Employer shall pay Employee a salary of $100,000 per year.\n"
        "3. Confidentiality: Employee agrees not to disclose any proprietary information.\n"
        "4. Termination: This agreement may be terminated by either party with 14 days notice.\n"
        "Risko: If Employee leaves within 1 year, they must pay back training costs of $5,000."
    )
    
    try:
        files = {'file': ('employment_contract.txt', dummy_text, 'text/plain')}
        resp = requests.post(f"{BASE_URL}/documents/", headers=headers, files=files)
        
        if resp.status_code == 200:
            data = resp.json()
            doc_id = data.get("doc_id") # Note: endpoint returns doc_id, filename, chunks
            if not doc_id:
                 # Fallback if structure is different (some endpoints return id)
                 doc_id = data.get("id")
            print(f"✅ Upload successful. Document ID: {doc_id}")
        else:
            print(f"❌ Upload failed: {resp.status_code} - {resp.text}")
            return
    except Exception as e:
        print(f"❌ Upload Error: {e}")
        return

    # 3. POLLING STATUS
    print("\n[3] Polling Processing Status (Waiting for LLM)...")
    max_retries = 90 # 90 seconds
    processing_complete = False
    
    for i in range(max_retries):
        try:
            resp = requests.get(f"{BASE_URL}/documents/{doc_id}/status", headers=headers)
            if resp.status_code == 200:
                status_data = resp.json()
                print(f"   - Attempt {i+1}: {status_data}")
                
                if status_data.get("status") == "complete" or (status_data.get("summary_ready") and status_data.get("clause_tags_ready")):
                    processing_complete = True
                    print("✅ Processing Complete!")
                    break
            else:
                 print(f"   - Attempt {i+1} failed to get status: {resp.status_code}")
        except Exception as e:
             print(f"   - Attempt {i+1} error: {e}")
        
        time.sleep(1)

    if not processing_complete:
        print("❌ Timeout waiting for LLM processing.")
        return

    # 4. VERIFY RESULTS
    print("\n[4] Verifying Results...")
    
    # Check Summary
    try:
        resp = requests.get(f"{BASE_URL}/documents/{doc_id}/summary", headers=headers)
        if resp.status_code == 200:
             summary = resp.json().get("summary")
             print(f"✅ Summary Generated ({len(summary)} chars):\n   > {summary[:100]}...")
        else:
             print(f"❌ Failed to get summary: {resp.status_code}")
    except Exception:
        print("❌ Error fetching summary")

    # Check Clause Tags (usually part of document details or status, but we can check document detail)
    try:
        resp = requests.get(f"{BASE_URL}/documents/{doc_id}", headers=headers)
        if resp.status_code == 200:
             doc = resp.json()
             clauses = doc.get("clause_tags")
             if clauses:
                 print(f"✅ Clause Tags Extracted: {str(clauses)[:100]}...")
             else:
                 print("⚠️  Clause tags empty.")
        else:
             print(f"❌ Failed to get document details: {resp.status_code}")
    except Exception:
        print("❌ Error fetching details")

    print("\n=== VERIFICATION COMPLETE ===")

if __name__ == "__main__":
    run_verification()
