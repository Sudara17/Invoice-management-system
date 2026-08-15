import urllib.request
import urllib.parse
import sqlite3
import json

BASE_URL = "http://localhost:8001"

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

def run_tests():
    print("Testing Business Profile and Invoice Snapshots...")

    # 1. Get current business profile
    status, profile = _req("GET", "/api/profile-gstin/profile")
    if status not in [200, 201]:
        print(f"Failed to get profile: {profile}")
        return
    profile_id = profile["id"]

    
    # 2. Update Business Profile
    update_data = {
        "business_name": "Old Business",
        "address_line_1": "123 Old St",
        "city": "Old City",
        "state": "Old State",
        "country": "Old Country",
        "zip_code": "111111",
        "cin_number": "CIN-OLD",
        "pan_number": "PANOLD"
    }
    status, res = _req("PUT", "/api/profile-gstin/profile", update_data)
    if status not in [200, 201]:
        print(f"Failed to update profile: {res}")
        return
    print("Profile updated to 'Old Business'")
    
    # 3. Create a test customer
    status, res = _req("POST", "/api/customers", {"customer_name": "Test Customer"})
    if status not in [200, 201]:
        print(f"Failed to create customer: {res}")
        return
    customer_id = res["id"]

    # 4. Create an item
    status, res = _req("POST", "/api/items", {"item_name": "Test Item", "rate": 100})
    if status not in [200, 201]:
        print(f"Failed to create item: {res}")
        return
    item_id = res["id"]

    # 2.5 Get or create GSTIN
    status, profile = _req("GET", "/api/profile-gstin/profile")
    if profile.get("gstins") and len(profile["gstins"]) > 0:
        gstin_id = profile["gstins"][0]["id"]
    else:
        status, res = _req("POST", "/api/profile-gstin/gstins", {"gstin": "27AAACC4175D1Z1", "display_name": "SAN"})
        gstin_id = res["id"]

    import uuid
    random_id = str(uuid.uuid4())[:8]
    # 5. Create an invoice (Old Business)
    invoice_data = {
        "business_profile_id": profile_id,
        "gstin_id": gstin_id,
        "customer_id": customer_id,
        "invoice_number": f"INV-{random_id}-1",
        "invoice_date": "2026-08-13",
        "items": [
            {
                "item_id": item_id,
                "quantity": 1,
                "rate": 100
            }
        ]
    }
    status, res = _req("POST", "/api/invoices", invoice_data)
    if status not in [200, 201]:
        print(f"Failed to create invoice 1: {res}")
        return
    inv1_id = res["id"]
    print(f"Created Invoice 1: {inv1_id}")

    # 6. Verify invoice 1 in database
    conn = sqlite3.connect("dev.db")
    c = conn.cursor()
    inv1_db_id = inv1_id.replace("-", "")
    c.execute("SELECT company_name, company_city FROM invoices WHERE id = ?", (inv1_db_id,))
    row1 = c.fetchone()
    print(f"Invoice 1 Snapshot in DB: {row1}")
    if not row1 or row1[0] != "Old Business":
        print("ERROR: Invoice 1 did not snapshot 'Old Business'")

    # 7. Update Business Profile to "New Business"
    update_data["business_name"] = "New Business"
    update_data["city"] = "New City"
    status, res = _req("PUT", "/api/profile-gstin/profile", update_data)
    print("Profile updated to 'New Business'")

    # 8. Create another invoice (New Business)
    invoice_data["invoice_number"] = f"INV-{random_id}-2"
    status, res = _req("POST", "/api/invoices", invoice_data)
    inv2_id = res["id"]
    print(f"Created Invoice 2: {inv2_id}")

    # 9. Verify invoice 2 in database
    inv2_db_id = inv2_id.replace("-", "")
    c.execute("SELECT company_name, company_city FROM invoices WHERE id = ?", (inv2_db_id,))
    row2 = c.fetchone()
    print(f"Invoice 2 Snapshot in DB: {row2}")
    if not row2 or row2[0] != "New Business":
        print("ERROR: Invoice 2 did not snapshot 'New Business'")

    # 10. Verify invoice 1 is still "Old Business"
    c.execute("SELECT company_name, company_city FROM invoices WHERE id = ?", (inv1_db_id,))
    row1_again = c.fetchone()
    print(f"Invoice 1 Snapshot in DB (after profile update): {row1_again}")
    if not row1_again or row1_again[0] != "Old Business":
        print("ERROR: Invoice 1 snapshot was overwritten!")

        
    conn.close()
    print("Tests completed.")

if __name__ == '__main__':
    run_tests()

