import requests
import json
import sqlite3

BASE_URL = "http://localhost:8000/api"

def print_result(name, res):
    print(f"--- {name} ---")
    print(f"Status: {res.status_code}")
    if res.status_code < 300:
        print("Success")
    else:
        print("Error:", res.text)
    print()

def run_tests():
    # 1. Update Business Profile
    print("Updating Business Profile...")
    profile_data = {
        "company_name": "Test Company Old",
        "email": "test@old.com",
        "phone": "1234567890",
        "address": "123 Old St",
        "gstin": "22AAAAA0000A1Z5",
        "bank_name": "Old Bank",
        "account_number": "123456789",
        "ifsc_code": "OLD0001",
        "branch": "Old Branch",
        "logo_url": "old_logo.png",
        "signature_url": "old_sig.png"
    }
    res = requests.post(f"{BASE_URL}/profile-gstin/profile", json=profile_data)
    print_result("POST Profile", res)
    
    # 2. Create Invoice
    invoice_data = {
        "customer_name": "Test Customer",
        "customer_email": "cust@test.com",
        "customer_phone": "9876543210",
        "billing_address": "456 Cust St",
        "shipping_address": "789 Ship St",
        "same_as_billing": False,
        "gstin": "33BBBBB0000B1Z5",
        "place_of_supply": "State",
        "invoice_date": "2023-01-01",
        "due_date": "2023-01-15",
        "reference": "REF123",
        "items": [
            {
                "description": "Test Item",
                "quantity": 1,
                "rate": 100,
                "amount": 100,
                "position_or_candidate": "Position 1"
            }
        ],
        "subtotal": 100,
        "tax_rate": 18,
        "tax_amount": 18,
        "total": 118,
        "amount_paid": 0,
        "balance_due": 118,
        "status": "Draft",
        "notes": "Test Notes",
        "terms": "Test Terms",
        "strip_color": "#123456"
    }
    res = requests.post(f"{BASE_URL}/invoices", json=invoice_data)
    print_result("POST Invoice", res)
    invoice_id = res.json().get("id") if res.status_code == 200 else None
    
    if invoice_id:
        print(f"Created invoice ID: {invoice_id}")
        
        # 3. GET Invoice
        res = requests.get(f"{BASE_URL}/invoices/{invoice_id}")
        print_result("GET Invoice", res)
        inv = res.json()
        
        # Check snapshot
        company_snapshot = inv.get("company_snapshot")
        if company_snapshot:
            print("Company snapshot saved.")
        else:
            print("ERROR: Company snapshot NOT saved.")
            
        print("Fields verified:")
        for field in ["billing_address", "shipping_address", "same_as_billing", "reference", "position_or_candidate", "notes", "terms", "status", "strip_color", "gstin"]:
            # Need to check items for position_or_candidate
            if field == "position_or_candidate":
                print(f"  {field}: {inv.get('items', [{}])[0].get('position_or_candidate')}")
            else:
                print(f"  {field}: {inv.get(field)}")
                
        # 4. Update Profile
        print("Updating Business Profile to NEW...")
        profile_data["company_name"] = "Test Company New"
        res = requests.post(f"{BASE_URL}/profile-gstin/profile", json=profile_data)
        
        # 5. GET Invoice again to verify snapshot didn't change
        res = requests.get(f"{BASE_URL}/invoices/{invoice_id}")
        inv2 = res.json()
        if inv2.get("company_snapshot", {}).get("company_name") == "Test Company Old":
            print("Historical snapshot verified (Old invoice retained Old business data)")
        else:
            print("ERROR: Historical snapshot changed!")
            
        # 6. Update Invoice
        update_data = {
            "customer_name": "Test Customer Updated",
            "same_as_billing": True,
            "status": "Sent"
        }
        res = requests.put(f"{BASE_URL}/invoices/{invoice_id}", json=update_data)
        print_result("PUT Invoice", res)
        
        # 7. GET ALL
        res = requests.get(f"{BASE_URL}/invoices")
        print_result("GET Invoices", res)
        
        # 8. Check Database manually
        print("Checking DB...")
        conn = sqlite3.connect("dev.db")
        c = conn.cursor()
        c.execute("SELECT customer_name, status, company_snapshot, strip_color FROM invoices WHERE id=?", (invoice_id,))
        row = c.fetchone()
        print(f"DB Row: {row}")
        conn.close()
        
        # 9. Delete Invoice
        res = requests.delete(f"{BASE_URL}/invoices/{invoice_id}")
        print_result("DELETE Invoice", res)
        
if __name__ == "__main__":
    run_tests()
