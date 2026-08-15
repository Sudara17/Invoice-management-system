import urllib.request
import urllib.parse
import sqlite3
import json
import uuid

BASE_URL = "http://localhost:8002"

def _req(method, path, data=None):
    url = f"{BASE_URL}{path}"
    req = urllib.request.Request(url, method=method)
    if data:
        req.add_header('Content-Type', 'application/json')
        data = json.dumps(data).encode('utf-8')
    try:
        with urllib.request.urlopen(req, data=data) as res:
            return res.status, json.loads(res.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()

def run_audit():
    # 1. Fetch Business Profile
    status, res = _req("GET", "/api/profile-gstin/profile")
    if status != 200:
        print(f"Failed to fetch profile: {status}")
        return
    profile_id = res["id"]

    conn = sqlite3.connect("dev.db")
    c = conn.cursor()
    c.execute("SELECT id FROM gstins LIMIT 1")
    gstin_id = c.fetchone()[0]
    
    c.execute("SELECT id FROM customers LIMIT 1")
    customer_id = c.fetchone()[0]
    
    c.execute("SELECT id FROM items LIMIT 2")
    items = c.fetchall()
    item1_id = items[0][0]
    item2_id = items[1][0] if len(items) > 1 else item1_id

    # 5. Create Invoice (POST)
    random_id = str(uuid.uuid4())[:8]
    invoice_data = {
        "business_profile_id": profile_id,
        "gstin_id": gstin_id,
        "customer_id": customer_id,
        "invoice_number": f"INV-AUDIT-{random_id}",
        "invoice_date": "2026-08-14",
        "due_date": "2026-08-30",
        "reference_number": "TEST-REF-001",
        "position_title": "Senior Developer",
        "candidate_name": "Test Candidate",
        "notes": "TEST CUSTOMER NOTE",
        "terms": "TEST TERMS",
        
        "billing_address_1": "Audit Billing 1",
        "billing_address_2": "Audit Billing 2",
        "billing_city": "Audit City",
        "billing_state": "Audit State",
        "billing_country": "Audit Country",
        "billing_pincode": "Audit Zip",
        
        "same_as_billing": False,
        "shipping_address_1": "A DIFFERENT SHIPPING ADDRESS 1",
        "shipping_address_2": "A DIFFERENT SHIPPING ADDRESS 2",
        "shipping_city": "Diff Ship City",
        "shipping_state": "Diff Ship State",
        "shipping_country": "Diff Ship Country",
        "shipping_pincode": "Diff Ship Zip",
        
        "bank_account_holder": "Test Account",
        "bank_account_number": "123456789",
        "bank_ifsc_code": "TEST0001234",
        "bank_name": "TEST BANK",
        "bank_branch_name": "TEST BRANCH",
        
        "status": "DRAFT",
        "items": [
            {
                "item_id": item1_id,
                "description": "Description A",
                "hsn_sac": "HSN001",
                "unit": "PCS",
                "quantity": 2,
                "rate": 100,
                "discount_percentage": 5,
                "gst_percentage": 18
            },
            {
                "item_id": item2_id,
                "description": "Description B",
                "hsn_sac": "HSN002",
                "unit": "KGS",
                "quantity": 3,
                "rate": 200,
                "discount_percentage": 10,
                "gst_percentage": 5
            }
        ],
        "strip_color": "#ff0000"
    }

    print("Submitting POST /api/invoices")
    status, res = _req("POST", "/api/invoices", invoice_data)
    if status != 200:
        print(f"Failed to create invoice: {status} {res}")
        return
    inv_id = res["id"]
    print(f"Created Invoice: {inv_id}")
    
    # 6. Fetch from API (GET)
    status, api_inv = _req("GET", f"/api/invoices/{inv_id}")
    if status != 200:
        print(f"Failed to fetch GET API: {status} {api_inv}")
        return
    
    print("\nAPI Response verified OK. Checking items:")
    for item in api_inv["items"]:
        print(f"  Item: {item['description']} Qty: {item['quantity']} Rate: {item['rate']}")

    print(f"API Custom Fields: Position={api_inv.get('position_title')} Candidate={api_inv.get('candidate_name')}")
    
    # 7. Check Database
    conn = sqlite3.connect("dev.db")
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    inv_db_id = inv_id.replace("-", "")
    c.execute("SELECT * FROM invoices WHERE id = ?", (inv_db_id,))
    db_inv = c.fetchone()
    
    print("\nDatabase Row Fields:")
    fields_to_check = [
        "reference_number", "position_title", "candidate_name", "notes", "terms",
        "shipping_address_1", "shipping_city",
        "bank_account_holder", "bank_account_number", "bank_ifsc_code", "bank_name", "bank_branch_name"
    ]
    for f in fields_to_check:
        print(f"  {f}: {db_inv[f]}")

if __name__ == "__main__":
    run_audit()
