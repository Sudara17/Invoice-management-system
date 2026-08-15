import traceback
import json
from app.database.session import SessionLocal
from app.repositories.invoice_repository import InvoiceRepository

db = SessionLocal()
data = {
    'business_profile_id': '93a38ae3-de95-41f3-bbad-5e42021c7ba5', 
    'gstin_id': '93a38ae3-de95-41f3-bbad-5e42021c7ba5', 
    'customer_id': '93a38ae3-de95-41f3-bbad-5e42021c7ba5', 
    'invoice_number': 'TEST-INV-12345', 
    'invoice_date': '2026-08-13', 
    'items': [{'quantity': 1, 'rate': 100}]
}
try: 
    InvoiceRepository.create_invoice(db, data)
    print('Success')
except Exception as e: 
    traceback.print_exc()
