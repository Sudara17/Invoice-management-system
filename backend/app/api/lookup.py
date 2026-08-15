from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.api.deps import get_db_session
from app.models.gstin import GSTIN
from app.models.customer import Customer
from app.models.item import Item
from app.models.business_profile import BusinessProfile
from app.models.invoice_setting import InvoiceSetting

router = APIRouter()


@router.get("/gstins")
def list_gstins(db: Session = Depends(get_db_session)):
    res = db.query(GSTIN).all()
    return [{"id": str(r.id), "gstin": r.gstin, "display_name": r.display_name, "business_profile_id": str(r.business_profile_id)} for r in res]


@router.get("/gstins/{gstin_id}")
def get_gstin_detail(gstin_id: str, db: Session = Depends(get_db_session)):
    import uuid
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")
    
    g = db.get(GSTIN, g_id)
    if not g or not getattr(g, "is_active", True):
        raise HTTPException(status_code=404, detail="GSTIN not found")

    bp = g.business_profile
    bank_details = [
        {
            "bank_name": b.bank_name,
            "branch_name": b.branch_name,
            "account_holder": b.account_holder,
            "account_number": b.account_number,
            "ifsc_code": b.ifsc_code,
        }
        for b in getattr(g, "bank_details", []) if getattr(b, "show_in_sales_invoice", False)
    ]

    invoice_settings = None
    if getattr(bp, "invoice_settings", None):
        s = bp.invoice_settings
        invoice_settings = {
            "invoice_prefix": s.invoice_prefix,
            "invoice_suffix": s.invoice_suffix,
            "starting_invoice_number": s.starting_invoice_number,
            "default_terms": s.default_terms,
            "default_notes": s.default_notes,
        }

    return {
        "id": str(g.id),
        "gstin": g.gstin,
        "business_profile": {
            "id": str(bp.id),
            "business_name": bp.business_name,
            "contact_person": bp.contact_person,
            "email": bp.email,
            "phone": bp.phone,
            "pan_number": bp.pan_number,
            "cin_number": getattr(g, "cin_number", None) or getattr(bp, "cin_number", None),
            "address_line_1": bp.address_line_1,
            "address_line_2": bp.address_line_2,
            "city": bp.city,
            "state": bp.state,
            "country": bp.country,
            "zip_code": bp.zip_code,
            "logo_path": bp.logo_path,
        },
        "bank_details": bank_details,
        "invoice_settings": invoice_settings,
    }


@router.get("/customers/search")
def search_customers(q: str = Query("", alias="query"), db: Session = Depends(get_db_session)):
    like = f"%{q}%"
    res = db.query(Customer).filter(
        (Customer.customer_name.ilike(like)) | (Customer.gstin.ilike(like)) | (Customer.email.ilike(like))
    ).limit(20).all()
    return [
        {
            "id": str(r.id),
            "customer_name": r.customer_name,
            "gstin": r.gstin,
            "pan_number": r.pan_number,
            "email": r.email,
            "phone": r.phone or r.mobile_number,
            "contact_person": r.contact_person,
            "contact_first_name": r.contact_first_name,
            "contact_last_name": r.contact_last_name,
            "mobile_country_code": r.mobile_country_code,
            "mobile_number": r.mobile_number,
            "billing_address": r.billing_address or r.billing_address_1,
            "billing_address_1": r.billing_address_1 or r.billing_address,
            "billing_address_2": r.billing_address_2,
            "shipping_address": r.shipping_address or r.shipping_address_1,
            "shipping_address_1": r.shipping_address_1 or r.shipping_address,
            "shipping_address_2": r.shipping_address_2,
            "same_as_billing": r.same_as_billing if r.same_as_billing is not None else True,
            "city": r.city,
            "state": r.state,
            "country": r.country,
            "zip_code": r.zip_code,
            "shipping_city": r.shipping_city or r.city,
            "shipping_state": r.shipping_state or r.state,
            "shipping_country": r.shipping_country or r.country,
            "shipping_zip": r.shipping_zip or r.zip_code,
        }
        for r in res
    ]


@router.get("/customers/{customer_id}")
def get_customer(customer_id: str, db: Session = Depends(get_db_session)):
    c = None
    try:
        uid = uuid.UUID(customer_id)
        c = db.get(Customer, uid)
    except Exception:
        pass

    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")
    return {
        "id": str(c.id),
        "customer_name": c.customer_name,
        "company_name": c.company_name,
        "contact_person": c.contact_person,
        "contact_first_name": c.contact_first_name,
        "contact_last_name": c.contact_last_name,
        "email": c.email,
        "phone": c.phone or c.mobile_number,
        "mobile_country_code": c.mobile_country_code,
        "mobile_number": c.mobile_number,
        "gstin": c.gstin,
        "pan_number": c.pan_number,
        "billing_address": c.billing_address or c.billing_address_1,
        "billing_address_1": c.billing_address_1 or c.billing_address,
        "billing_address_2": c.billing_address_2,
        "shipping_address": c.shipping_address or c.shipping_address_1,
        "shipping_address_1": c.shipping_address_1 or c.shipping_address,
        "shipping_address_2": c.shipping_address_2,
        "same_as_billing": c.same_as_billing if c.same_as_billing is not None else True,
        "city": c.city,
        "state": c.state,
        "country": c.country,
        "zip_code": c.zip_code,
        "shipping_city": c.shipping_city or c.city,
        "shipping_state": c.shipping_state or c.state,
        "shipping_country": c.shipping_country or c.country,
        "shipping_zip": c.shipping_zip or c.zip_code,
        "notes": c.notes,
    }


@router.get("/items/search")
def search_items(q: str = Query("", alias="query"), db: Session = Depends(get_db_session)):
    like = f"%{q}%"
    res = db.query(Item).filter((Item.item_name.ilike(like)) | (Item.hsn_sac.ilike(like))).limit(50).all()
    return [
        {
            "id": str(r.id), 
            "item_name": r.item_name, 
            "hsn_sac": r.hsn_sac, 
            "unit": r.unit,
            "unit_price": float(r.unit_price) if r.unit_price is not None else None, 
            "gst_percentage": float(r.gst_percentage) if r.gst_percentage is not None else None,
            "discount_percentage": float(r.discount_percentage) if r.discount_percentage is not None else None,
            "notes": r.notes
        }
        for r in res
    ]


@router.get("/items/{item_id}")
def get_item(item_id: str, db: Session = Depends(get_db_session)):
    it = db.get(Item, item_id)
    if not it:
        raise HTTPException(status_code=404, detail="Item not found")
    return {
        "id": str(it.id),
        "item_name": it.item_name,
        "hsn_sac": it.hsn_sac,
        "unit": getattr(it, 'unit', None),
        "unit_price": float(it.unit_price) if it.unit_price is not None else None,
        "gst_percentage": float(it.gst_percentage) if it.gst_percentage is not None else None,
        "discount_percentage": float(it.discount_percentage) if it.discount_percentage is not None else None,
        "notes": getattr(it, 'notes', None),
    }


@router.get("/invoice-settings")
def get_invoice_settings(db: Session = Depends(get_db_session)):
    s = db.query(InvoiceSetting).first()
    if not s:
        return {"invoice_prefix": "INV", "invoice_suffix": "", "starting_invoice_number": 1, "cin_number": "", "default_terms": "", "default_notes": "", "show_bank_details": True}
    return {"invoice_prefix": s.invoice_prefix, "invoice_suffix": s.invoice_suffix, "starting_invoice_number": s.starting_invoice_number, "cin_number": getattr(s, 'cin_number', None), "default_terms": s.default_terms, "default_notes": s.default_notes, "show_bank_details": s.show_bank_details}


@router.get("/business-profile/default")
def get_default_business_profile(db: Session = Depends(get_db_session)):
    bp = db.query(BusinessProfile).first()
    if not bp:
        bp = BusinessProfile(
            business_name="My Company",
            email="admin@mycompany.com",
            address_line_1="123 Street",
            city="City",
            country="Country"
        )
        db.add(bp)
        db.commit()
        db.refresh(bp)
    bank_details = [
        {"bank_name": b.bank_name, "branch_name": b.branch_name, "account_holder": b.account_holder, "account_number": b.account_number, "ifsc_code": b.ifsc_code}
        for b in getattr(bp, "bank_details", [])
    ]

    return {"id": str(bp.id), "business_name": bp.business_name, "address_line_1": bp.address_line_1, "address_line_2": bp.address_line_2, "pan_number": bp.pan_number, "cin_number": bp.cin_number, "contact": bp.contact_person, "email": bp.email, "phone": bp.phone, "city": bp.city, "state": bp.state, "country": bp.country, "zip_code": bp.zip_code, "logo_path": bp.logo_path, "bank_details": bank_details}
