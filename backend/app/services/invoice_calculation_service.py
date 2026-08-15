from decimal import Decimal, ROUND_HALF_UP
from typing import Dict, Any, List
from app.models.business_profile import BusinessProfile
from app.models.customer import Customer


def _to_decimal(v) -> Decimal:
    if v is None:
        return Decimal(0)
    return Decimal(str(v))


def calculate_invoice(db, invoice_payload: Dict[str, Any], round_off_enabled: bool = False) -> Dict[str, Any]:
    # Fetch business and customer for state comparison
    import uuid
    bp = None
    cust = None
    if invoice_payload.get("business_profile_id"):
        bp_id = invoice_payload.get("business_profile_id")
        if isinstance(bp_id, str): bp_id = uuid.UUID(bp_id)
        bp = db.get(BusinessProfile, bp_id)
    if invoice_payload.get("customer_id"):
        c_id = invoice_payload.get("customer_id")
        if isinstance(c_id, str): c_id = uuid.UUID(c_id)
        cust = db.get(Customer, c_id)

    business_state = getattr(bp, "state", None) if bp else None
    customer_state = getattr(cust, "state", None) if cust else None

    same_state = True
    if business_state is not None and customer_state is not None:
        same_state = business_state == customer_state

    items_in = invoice_payload.get("items", [])

    calc_items: List[Dict[str, Any]] = []

    subtotal = Decimal("0.00")
    discount_total = Decimal("0.00")
    taxable_total = Decimal("0.00")
    cgst_total = Decimal("0.00")
    sgst_total = Decimal("0.00")
    igst_total = Decimal("0.00")

    for it in items_in:
        qty = _to_decimal(it.get("quantity") or 0)
        rate = _to_decimal(it.get("rate") or 0)
        gross = (qty * rate).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        # discount: support percent or absolute
        disc_amt = Decimal("0.00")
        if it.get("discount_percentage") is not None:
            disc_pct = _to_decimal(it.get("discount_percentage"))
            disc_amt = (gross * disc_pct / Decimal(100)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        elif it.get("discount_amount") is not None:
            disc_amt = _to_decimal(it.get("discount_amount")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        taxable = (gross - disc_amt).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        gst_pct = _to_decimal(it.get("gst_percentage") or 0)
        if same_state:
            half_tax = (taxable * gst_pct / Decimal(100) / Decimal(2)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            cgst = half_tax
            sgst = half_tax
            igst = Decimal("0.00")
        else:
            cgst = Decimal("0.00")
            sgst = Decimal("0.00")
            igst = (taxable * gst_pct / Decimal(100)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        line_total = (taxable + cgst + sgst + igst).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        subtotal += gross
        discount_total += disc_amt
        taxable_total += taxable
        cgst_total += cgst
        sgst_total += sgst
        igst_total += igst

        calc_items.append({
            "item_id": it.get("item_id"),
            "description": it.get("description"),
            "hsn_sac": it.get("hsn_sac"),
            "unit": it.get("unit"),
            "quantity": float(qty),
            "rate": float(rate),
            "gross_amount": float(gross),
            "discount_percentage": float(disc_pct) if it.get("discount_percentage") is not None else None,
            "discount_amount": float(disc_amt),
            "taxable_amount": float(taxable),
            "gst_percentage": float(gst_pct),
            "cgst": float(cgst),
            "sgst": float(sgst),
            "igst": float(igst),
            "line_total": float(line_total),
        })

    total_tax = (cgst_total + sgst_total + igst_total).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    grand = (taxable_total + total_tax).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

    round_off = Decimal("0.00")
    grand_total = grand
    if round_off_enabled:
        rounded = grand.quantize(Decimal("1"), rounding=ROUND_HALF_UP)
        round_off = (rounded - grand).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        grand_total = (grand + round_off).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

    return {
        "items": calc_items,
        "totals": {
            "subtotal": float(subtotal.quantize(Decimal("0.01"))),
            "discount_total": float(discount_total.quantize(Decimal("0.01"))),
            "taxable_amount": float(taxable_total.quantize(Decimal("0.01"))),
            "cgst_total": float(cgst_total.quantize(Decimal("0.01"))),
            "sgst_total": float(sgst_total.quantize(Decimal("0.01"))),
            "igst_total": float(igst_total.quantize(Decimal("0.01"))),
            "total_tax": float(total_tax),
            "round_off": float(round_off),
            "grand_total": float(grand_total),
        },
    }
