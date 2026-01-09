import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000/api"
MOCK_DIVORCE_DOC = """
IN THE CIRCUIT COURT OF THE SIXTH JUDICIAL CIRCUIT
IN AND FOR PINELLAS COUNTY, FLORIDA
FAMILY LAW DIVISION

Case No. 24-00123-FD
Division: B

JANE DOE,
Petitioner,

and

JOHN DOE,
Respondent.

FINAL JUDGMENT OF DISSOLUTION OF MARRIAGE

This cause came before the Court for a final hearing on January 15, 2024. The Court, having reviewed the file and heard testimony, finds as follows:

1. JURISDICTION: The Court has jurisdiction over the parties and the subject matter.

2. DISSOLUTION: The marriage between Jane Doe and John Doe is irretrievably broken and is hereby DISSOLVED.

3. PARENTING PLAN: The parties shall share parental responsibility for the minor child, Baby Doe (DOB: 1/1/2020). The attached Parenting Plan is ratified and made part of this order.

4. ALIMONY: Respondent shall pay to Petitioner rehabilitative alimony in the amount of $1,000 per month for a period of 24 months, commencing February 1, 2024.

5. ASSETS AND LIABILITIES: 
   a. The Marital Home located at 123 Palm Way is awarded to Petitioner.
   b. Respondent shall retain his 401(k) retirement account.

6. RESTORATION OF NAME: Petitioner is restored to her maiden name: Jane Smith.

ORDERED AND ADJUDGED in Pinellas County, Florida, on this 15th day of January, 2024.

___________________________
Circuit Judge
"""

def run_simulation():
    print("=== SIMULATING DIVORCE DOCUMENT WORKFLOW ===")
    
    # 1. Login
    email = "lawyer_divorce@example.com"
    password = "password123"
    try:
        requests.post(f"{BASE_URL}/auth/signup", json={"email": email, "password": password})
        resp = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
        token = resp.json().get("access_token")
        print("✅ Logged in")
    except Exception as e:
        print(f"❌ Auth failed: {e}")
        return

    headers = {"Authorization": f"Bearer {token}"}

    # 2. Upload
    print("Uploading Divorce Decree...")
    files = {'file': ('Final_Judgment_Doe_v_Doe.txt', MOCK_DIVORCE_DOC, 'text/plain')}
    resp = requests.post(f"{BASE_URL}/documents/", headers=headers, files=files) 
    doc_id = resp.json().get("doc_id") or resp.json().get("id")
    print(f"✅ Uploaded. ID: {doc_id}")

    # 3. Wait for Processing
    print("Waiting for AI Extraction...")
    for i in range(300): # Wait up to 5 mins
        resp = requests.get(f"{BASE_URL}/documents/{doc_id}", headers=headers)
        data = resp.json()
        status = data.get("processing_status")
        if status == "complete" or data.get("clause_tags"):
            print("✅ Processing Complete!")
            print("-" * 40)
            
            # 4. Verify Fields for UI
            tags = data.get("clause_tags") or {}
            print("EXTRACTED DATA FOR UI:")
            
            # Mapping verification based on DocumentView.jsx
            print(f"1. Parties (UI: Parties Involved): {tags.get('parties')}")
            print(f"2. Dates (UI: Duration / Period): {tags.get('dates')}") 
            print(f"3. Termination (UI: Consequences of Breach): {tags.get('termination')}") 
            print(f"4. Confidentiality (UI: Confidential Info): {tags.get('confidentiality')}")
            print(f"5. Case Details: {tags.get('case_details')}")
            
            # Divorce specific checks (custom logic check)
            full_summary = data.get("summary_text")
            print(f"\nSummary Excerpt: {full_summary[:200]}...")
            
            return
        time.sleep(1)
    
    print("❌ Timeout waiting for processing.")

if __name__ == "__main__":
    run_simulation()
