from fastapi.testclient import TestClient
from app.main import app
import uuid

bp_id = '0cdd29e1-964f-448d-9915-06c8825cfc21'
c_id = '1569f594-dcd5-4f1d-89fe-0f65bdb34186'
gstin_id = 'e94ba685-7636-4585-8895-4beac2d7e155'

payload = {
    'business_profile_id': bp_id,
    'gstin_id': gstin_id,
    'customer_id': c_id,
    'invoice_number': 'TEST-' + str(uuid.uuid4())[:8],
    'invoice_date': '2026-08-13',
    'reference_number': 'TEST-REF-001',
    'status': 'finalized',
    'same_as_billing': False,
    'billing_address_1': '100 Billing Street',
    'billing_city': 'Chennai',
    'billing_state': 'Tamil Nadu',
    'billing_zip_code': '600119',
    'billing_country': 'India',
    'shipping_address_1': '900 Shipping Avenue',
    'shipping_city': 'Bangalore',
    'shipping_state': 'Karnataka',
    'shipping_zip_code': '560001',
    'shipping_country': 'India',
    'items': [
        {
            'description': 'AI Consulting',
            'quantity': 2,
            'rate': 50000,
            'discount_percentage': 10,
            'gst_percentage': 18
        }
    ]
}

client = TestClient(app)
try:
    response = client.post("/api/invoices", json=payload)
    print("Status:", response.status_code)
    print("Body:", response.json())
except Exception as e:
    import traceback
    traceback.print_exc()
