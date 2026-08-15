import urllib.request
import json
import uuid

bp_id = '0cdd29e1-964f-448d-9915-06c8825cfc21'
c_id = '1569f594-dcd5-4f1d-89fe-0f65bdb34186'

payload = {
    'business_profile_id': bp_id,
    'gstin_id': 'e94ba685-7636-4585-8895-4beac2d7e155',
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

print("Posting payload...")
req = urllib.request.Request('http://127.0.0.1:8000/api/invoices', data=json.dumps(payload).encode('utf-8'), headers={'Content-Type': 'application/json'})
try:
    with urllib.request.urlopen(req) as response:
        print('Status:', response.status)
        data = json.loads(response.read().decode('utf-8'))
        print('ID:', data.get('id'))
        
        # Verify GET response
        req2 = urllib.request.Request(f"http://127.0.0.1:8000/api/invoices/{data['id']}")
        with urllib.request.urlopen(req2) as res2:
            inv = json.loads(res2.read().decode('utf-8'))
            print('GET same_as_billing:', inv.get('same_as_billing'))
            print('GET billing:', inv.get('billing_address_1'))
            print('GET shipping:', inv.get('shipping_address_1'))
            print('GET status:', inv.get('status'))
            
except Exception as e:
    print('Error:', e)
    if hasattr(e, 'read'):
        print(e.read().decode('utf-8'))
