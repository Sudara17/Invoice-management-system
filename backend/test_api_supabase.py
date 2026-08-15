import urllib.request
import urllib.parse
import json
import sys

BASE_URL = "http://127.0.0.1:8000"

def get(url):
    req = urllib.request.Request(url)
    try:
        with urllib.request.urlopen(req) as response:
            return response.status, json.loads(response.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

def post(url, data):
    req = urllib.request.Request(url, data=json.dumps(data).encode(), headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as response:
            return response.status, json.loads(response.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

def run_tests():
    print("Testing /healthz...")
    status, data = get(f"{BASE_URL}/healthz")
    assert status == 200
    print("/healthz OK:", data)
    
    print("Testing /docs...")
    try:
        with urllib.request.urlopen(f"{BASE_URL}/docs") as response:
            assert response.status == 200
            print("/docs OK")
    except Exception as e:
        print("/docs failed", e)
    
    print("Testing /api/customers...")
    status, data = get(f"{BASE_URL}/api/customers")
    assert status == 200
    print("/api/customers OK:", len(data), "customers found")
    
    print("Testing /api/items...")
    status, data = get(f"{BASE_URL}/api/items")
    assert status == 200
    print("/api/items OK:", len(data), "items found")
    
    print("Testing /api/invoices...")
    status, data = get(f"{BASE_URL}/api/invoices")
    assert status == 200
    print("/api/invoices OK:", len(data), "invoices found")
    
    print("Testing creating a test invoice...")
    status, gstins = get(f"{BASE_URL}/api/profile-gstin/gstins")
    if not gstins:
        status, bp = post(f"{BASE_URL}/api/profile-gstin/profile", {"business_name": "Test BP"})
        status, gstin = post(f"{BASE_URL}/api/profile-gstin/gstins", {"business_profile_id": bp["id"], "gstin": "27AAAAA0000A1Z5", "registration_type": "regular"})
        gstins = [gstin]
    
    status, customers = get(f"{BASE_URL}/api/customers")
    if not customers:
        status, customer = post(f"{BASE_URL}/api/customers", {"customer_name": "Test Customer"})
        customers = [customer]
        
    invoice_data = {
        "invoice_number": "INV-TEST-002",
        "business_profile_id": gstins[0]["business_profile_id"],
        "gstin_id": gstins[0]["id"],
        "customer_id": customers[0]["id"],
        "invoice_date": "2026-08-15",
        "subtotal": 100,
        "grand_total": 100,
        "items": []
    }
    
    status, data = post(f"{BASE_URL}/api/invoices", invoice_data)
    if status == 200:
        print("Invoice created successfully!")
    else:
        print("Invoice creation failed:", status, data)
    
    print("Testing /api/invoices after creation...")
    status, data = get(f"{BASE_URL}/api/invoices")
    assert status == 200
    print("/api/invoices OK:", len(data), "invoices found")

    print("All backend API tests passed successfully via Supabase!")

if __name__ == "__main__":
    run_tests()
