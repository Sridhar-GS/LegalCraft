import requests
import string
import random
import sys

BASE_URL = "http://127.0.0.1:8000/api"

def generate_random_string(length=8):
    letters = string.ascii_lowercase
    return ''.join(random.choice(letters) for i in range(length))

def register_and_login(name):
    email = f"{name.replace(' ', '')}_{generate_random_string()}@example.com"
    password = "password123"
    print(f"[{name}] Registering {email}...")
    
    # Signup
    requests.post(f"{BASE_URL}/auth/signup", json={"email": email, "password": password})
    
    # Login
    resp = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    if resp.status_code != 200:
        print(f"[{name}] Login failed: {resp.text}")
        sys.exit(1)
        
    token = resp.json().get("access_token")
    return token, email

def upload_doc(token, filename):
    headers = {"Authorization": f"Bearer {token}"}
    files = {'file': (filename, b'Sample content for isolation test.', 'text/plain')}
    resp = requests.post(f"{BASE_URL}/documents/", headers=headers, files=files)
    if resp.status_code == 200:
        return resp.json().get("id") or resp.json().get("doc_id")
    return None

def list_docs(token):
    headers = {"Authorization": f"Bearer {token}"}
    resp = requests.get(f"{BASE_URL}/documents/", headers=headers)
    if resp.status_code == 200:
        return resp.json()
    return []

def run_test():
    print("=== VERIFYING USER ISOLATION ===")
    
    # 1. Create two users
    token_a, email_a = register_and_login("User A")
    token_b, email_b = register_and_login("User B")
    
    # 2. Upload doc for User A
    print(f"\n[User A] Uploading doc_a.txt...")
    doc_a_id = upload_doc(token_a, "doc_a.txt")
    print(f"[User A] Uploaded ID: {doc_a_id}")
    
    # 3. Upload doc for User B
    print(f"[User B] Uploading doc_b.txt...")
    doc_b_id = upload_doc(token_b, "doc_b.txt")
    print(f"[User B] Uploaded ID: {doc_b_id}")
    
    # 4. Check User A's list
    print(f"\n[User A] Fetching documents...")
    docs_a = list_docs(token_a)
    ids_a = [d['id'] for d in docs_a]
    print(f"[User A] Visible IDs: {ids_a}")
    
    # 5. Check User B's list
    print(f"[User B] Fetching documents...")
    docs_b = list_docs(token_b)
    ids_b = [d['id'] for d in docs_b]
    print(f"[User B] Visible IDs: {ids_b}")
    
    # 6. Verify Isolation
    success = True
    if doc_a_id not in ids_a:
        print("❌ User A cannot see their own document!")
        success = False
    if doc_b_id in ids_a:
        print("❌ User A can see User B's document!")
        success = False
        
    if doc_b_id not in ids_b:
        print("❌ User B cannot see their own document!")
        success = False
    if doc_a_id in ids_b:
        print("❌ User B can see User A's document!")
        success = False
        
    if success:
        print("\n✅ PASSED: Data isolation is working correctly.")
    else:
        print("\n❌ FAILED: Data isolation breach detected.")
        sys.exit(1)

if __name__ == "__main__":
    run_test()
