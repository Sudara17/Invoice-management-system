import urllib.request
import urllib.parse
import sqlite3
import json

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

def run_test():
    inv_id = "335434b4-0bd9-4c42-999a-5ce870b4e76b"
    print(f"Fetching invoice {inv_id}")
    
    status, inv = _req("GET", f"/api/invoices/{inv_id}")
    if status != 200:
        print(f"Failed to fetch invoice: {status} {inv}")
        return
    
    print("Snapshot fields in API response:")
    fields = [
        "company_name", "company_address_1", "company_city", 
        "company_state", "company_country", "company_zip_code",
        "company_pan_number", "company_gstin", "company_cin_number"
    ]
    for f in fields:
        print(f"  {f}: {inv.get(f)}")

if __name__ == "__main__":
    run_test()
