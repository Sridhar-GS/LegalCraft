import requests
import time
import random
import string

BASE_URL = "http://127.0.0.1:8000/api"

def generate_random_string(length=8):
    letters = string.ascii_lowercase
    return ''.join(random.choice(letters) for i in range(length))

def run_tests():
    print("=== STARTING API END-TO-END TEST ===")
    
    # 1. AUTH: SIGNUP
    print("\n[1] Testing Signup...")
    random_str = generate_random_string()
    email = f"test_{random_str}@example.com"
    password = "password123"
    
    try:
        resp = requests.post(f"{BASE_URL}/auth/signup", json={"email": email, "password": password})
        if resp.status_code == 200:
            print(f"✅ Signup successful for {email}")
        elif resp.status_code == 400 and "already registered" in resp.text:
            print(f"⚠️  User {email} already exists, proceeding to login.")
        else:
            print(f"❌ Signup failed: {resp.status_code} - {resp.text}")
            return
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        return

    # 2. AUTH: LOGIN
    print("\n[2] Testing Login...")
    token = None
    try:
        resp = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
        if resp.status_code == 200:
            data = resp.json()
            token = data.get("access_token")
            print(f"✅ Login successful. Token received.")
        else:
            print(f"❌ Login failed: {resp.status_code} - {resp.text}")
            return
    except Exception as e:
        print(f"❌ Login Error: {e}")
        return

    headers = {"Authorization": f"Bearer {token}"}

    # 3. DOCUMENT: UPLOAD
    print("\n[3] Testing Document Upload...")
    doc_id = None
    try:
        # Create a dummy file
        files = {'file': ('test_contract.txt', b'This is a sample legal contract for testing purposes. Party A agrees to terms with Party B.', 'text/plain')}
        resp = requests.post(f"{BASE_URL}/documents/", headers=headers, files=files)
        
        if resp.status_code == 200:
            data = resp.json()
            doc_id = data.get("id")
            print(f"✅ Upload successful. Document ID: {doc_id}")
            print(f"   - Filename: {data.get('filename')}")
            print(f"   - Status: {data.get('processing_status')}")
        else:
            print(f"❌ Upload failed: {resp.status_code} - {resp.text}")
            # Continuing might be possible if listing works, but upload is critical
    except Exception as e:
        print(f"❌ Upload Error: {e}")

    # 4. DOCUMENT: LIST
    print("\n[4] Testing Document List...")
    try:
        resp = requests.get(f"{BASE_URL}/documents/", headers=headers)
        if resp.status_code == 200:
            docs = resp.json()
            print(f"✅ List retrieved. Found {len(docs)} documents.")
            found = any(d['id'] == doc_id for d in docs)
            if found:
                print("   - Verified: Newly uploaded document is in the list.")
            else:
                print("   - ⚠️ Newly uploaded document NOT found in list.")
        else:
            print(f"❌ List failed: {resp.status_code} - {resp.text}")
    except Exception as e:
        print(f"❌ List Error: {e}")

    # 5. ADMIN CHECK (Optional but requested)
    print("\n[5] Testing Admin Access...")
    try:
        # Login as Admin
        admin_email = "admin@legalcraft.com"
        admin_pass = "legalcraft"
        resp = requests.post(f"{BASE_URL}/auth/login", json={"email": admin_email, "password": admin_pass})
        if resp.status_code == 200:
            admin_token = resp.json().get("access_token")
            admin_headers = {"Authorization": f"Bearer {admin_token}"}
            print("✅ Admin Login successful.")
            
            # Fetch Users
            resp_users = requests.get(f"{BASE_URL}/admin/users", headers=admin_headers)
            if resp_users.status_code == 200:
                print(f"✅ Admin Users Fetch successful. Count: {len(resp_users.json())}")
            else:
                print(f"❌ Admin Users Fetch failed: {resp_users.status_code}")
        else:
            print(f"⚠️  Admin Login failed (Default admin might not exist yet): {resp.status_code}")
    except Exception as e:
        print(f"❌ Admin Test Error: {e}")

    print("\n=== TEST COMPLETE ===")

if __name__ == "__main__":
    run_tests()
