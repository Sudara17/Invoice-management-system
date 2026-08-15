from decimal import Decimal
from app.services.invoice_calculation_service import calculate_invoice


class DummyDB:
    def get(self, model, id):
        return None


def test_basic_percent_discount_same_state():
    db = DummyDB()
    payload = {
        "business_profile_id": None,
        "customer_id": None,
        "items": [
            {"description": "Item A", "quantity": 2, "rate": 100, "gst_percentage": 18, "discount_percentage": 10}
        ]
    }
    res = calculate_invoice(db, payload, round_off_enabled=False)
    totals = res["totals"]
    assert totals["subtotal"] == 200.00
    assert totals["discount_total"] == 20.00
    assert totals["taxable_amount"] == 180.00
    # For same state default we assume same_state True: CGST & SGST each = taxable * 9% = 16.2
    assert round(totals["cgst_total"],2) == 16.20
    assert round(totals["sgst_total"],2) == 16.20
    assert totals["grand_total"] == round(180.0 + 16.2 + 16.2,2)


def test_igst_different_state():
    class DB2:
        def get(self, model, id):
            if model.__name__ == 'BusinessProfile':
                class BP: state = 'KA'
                return BP()
            if model.__name__ == 'Customer':
                class C: state = 'MH'
                return C()
            return None

    db = DB2()
    payload = {
        "business_profile_id": 1,
        "customer_id": 2,
        "items": [
            {"description": "Item B", "quantity": 1, "rate": 1000, "gst_percentage": 12}
        ]
    }
    res = calculate_invoice(db, payload, round_off_enabled=False)
    totals = res["totals"]
    assert totals["subtotal"] == 1000.00
    assert totals["igst_total"] == 120.00
    assert totals["grand_total"] == 1120.00


def test_round_off_enabled():
    db = DummyDB()
    payload = {
        "items": [
            {"description": "Item C", "quantity": 1, "rate": 10.33, "gst_percentage": 0}
        ]
    }
    res = calculate_invoice(db, payload, round_off_enabled=True)
    totals = res["totals"]
    # taxable = 10.33, grand = 10.33, rounded = 10 -> round_off = -0.33, grand_total = 10.00
    assert totals["grand_total"] == 10.00
    assert round(totals["round_off"],2) == float(round(Decimal('10') - Decimal('10.33'),2))
