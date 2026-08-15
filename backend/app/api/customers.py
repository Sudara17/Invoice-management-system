import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.api.deps import get_db_session
from app.models.customer import Customer
from app.models.invoice import Invoice
from app.schemas.customer_schema import CustomerCreate, CustomerUpdate, CustomerResponse

router = APIRouter()


def _format_customer_dict(c: Customer) -> dict:
    return {
        "id": str(c.id),
        "customer_name": c.customer_name or "",
        "gstin": c.gstin or "",
        "pan_number": c.pan_number or "",
        "contact_first_name": c.contact_first_name or "",
        "contact_last_name": c.contact_last_name or "",
        "contact_person": c.contact_person or "",
        "email": c.email or "",
        "mobile_country_code": c.mobile_country_code or "",
        "mobile_number": c.mobile_number or c.phone or "",
        "phone": c.phone or c.mobile_number or "",
        "billing_address": c.billing_address or c.billing_address_1 or "",
        "billing_address_1": c.billing_address_1 or c.billing_address or "",
        "billing_address_2": c.billing_address_2 or "",
        "city": c.city or "",
        "state": c.state or "",
        "zip_code": c.zip_code or "",
        "country": c.country or "",
        "same_as_billing": c.same_as_billing if c.same_as_billing is not None else True,
        "shipping_address": c.shipping_address or c.shipping_address_1 or "",
        "shipping_address_1": c.shipping_address_1 or c.shipping_address or "",
        "shipping_address_2": c.shipping_address_2 or "",
        "shipping_city": c.shipping_city or c.city or "",
        "shipping_state": c.shipping_state or c.state or "",
        "shipping_zip": c.shipping_zip or c.zip_code or "",
        "shipping_country": c.shipping_country or c.country or "",
        "notes": c.notes or "",
    }


@router.get("", response_model=List[CustomerResponse])
@router.get("/", response_model=List[CustomerResponse])
def list_customers(
    search: Optional[str] = Query(None, alias="query"),
    db: Session = Depends(get_db_session)
):
    query = db.query(Customer)
    if search:
        like = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Customer.customer_name.ilike(like),
                Customer.gstin.ilike(like),
                Customer.email.ilike(like),
                Customer.pan_number.ilike(like),
            )
        )
    records = query.order_by(Customer.created_at.desc()).all()
    return [_format_customer_dict(c) for c in records]


@router.post("", response_model=CustomerResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=CustomerResponse, status_code=status.HTTP_201_CREATED)
def create_customer(
    payload: CustomerCreate,
    db: Session = Depends(get_db_session)
):
    if not payload.customer_name or not payload.customer_name.strip():
        raise HTTPException(status_code=400, detail="Customer Name is required.")

    contact_person = payload.contact_person
    if not contact_person and (payload.contact_first_name or payload.contact_last_name):
        contact_person = f"{payload.contact_first_name or ''} {payload.contact_last_name or ''}".strip()

    phone = payload.phone
    if not phone and payload.mobile_number:
        if payload.mobile_country_code:
            phone = f"{payload.mobile_country_code} {payload.mobile_number}".strip()
        else:
            phone = payload.mobile_number

    same_as = payload.same_as_billing if payload.same_as_billing is not None else True
    billing_addr = payload.billing_address
    shipping_addr = payload.billing_address if same_as else payload.shipping_address

    customer = Customer(
        customer_name=payload.customer_name.strip(),
        gstin=payload.gstin.strip() if payload.gstin else None,
        pan_number=payload.pan_number.strip() if payload.pan_number else None,
        contact_first_name=payload.contact_first_name.strip() if payload.contact_first_name else None,
        contact_last_name=payload.contact_last_name.strip() if payload.contact_last_name else None,
        contact_person=contact_person,
        email=payload.email.strip() if payload.email else None,
        mobile_country_code=payload.mobile_country_code.strip() if payload.mobile_country_code else None,
        mobile_number=payload.mobile_number.strip() if payload.mobile_number else None,
        phone=phone,
        billing_address=billing_addr,
        billing_address_1=billing_addr,
        same_as_billing=same_as,
        shipping_address=shipping_addr,
        shipping_address_1=shipping_addr,
        city=payload.city.strip() if payload.city else None,
        state=payload.state.strip() if payload.state else None,
        zip_code=payload.zip_code.strip() if payload.zip_code else None,
        country=payload.country.strip() if payload.country else None,
        shipping_city=(payload.city.strip() if payload.city else None) if same_as else (payload.shipping_city.strip() if payload.shipping_city else None),
        shipping_state=(payload.state.strip() if payload.state else None) if same_as else (payload.shipping_state.strip() if payload.shipping_state else None),
        shipping_zip=(payload.zip_code.strip() if payload.zip_code else None) if same_as else (payload.shipping_zip.strip() if payload.shipping_zip else None),
        shipping_country=(payload.country.strip() if payload.country else None) if same_as else (payload.shipping_country.strip() if payload.shipping_country else None),
        notes=payload.notes,
    )

    db.add(customer)
    db.commit()
    db.refresh(customer)
    return _format_customer_dict(customer)


@router.get("/search", response_model=List[CustomerResponse])
def search_customers(
    search: Optional[str] = Query(None, alias="query"),
    db: Session = Depends(get_db_session)
):
    query = db.query(Customer)
    if search and search.strip():
        like = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Customer.customer_name.ilike(like),
                Customer.gstin.ilike(like),
                Customer.email.ilike(like),
                Customer.pan_number.ilike(like),
            )
        )
    records = query.order_by(Customer.created_at.desc()).limit(20).all()
    return [_format_customer_dict(c) for c in records]


@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(
    customer_id: str,
    db: Session = Depends(get_db_session)
):
    try:
        uid = uuid.UUID(customer_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Customer ID format")

    c = db.get(Customer, uid)
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")
    return _format_customer_dict(c)



@router.put("/{customer_id}", response_model=CustomerResponse)
def update_customer(
    customer_id: str,
    payload: CustomerUpdate,
    db: Session = Depends(get_db_session)
):
    try:
        uid = uuid.UUID(customer_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Customer ID format")

    c = db.get(Customer, uid)
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")

    if payload.customer_name is not None:
        if not payload.customer_name.strip():
            raise HTTPException(status_code=400, detail="Customer Name cannot be empty")
        c.customer_name = payload.customer_name.strip()

    if payload.gstin is not None:
        c.gstin = payload.gstin.strip() if payload.gstin else None
    if payload.pan_number is not None:
        c.pan_number = payload.pan_number.strip() if payload.pan_number else None
    if payload.contact_first_name is not None:
        c.contact_first_name = payload.contact_first_name.strip() if payload.contact_first_name else None
    if payload.contact_last_name is not None:
        c.contact_last_name = payload.contact_last_name.strip() if payload.contact_last_name else None
    
    if payload.contact_person is not None:
        c.contact_person = payload.contact_person
    elif c.contact_first_name or c.contact_last_name:
        c.contact_person = f"{c.contact_first_name or ''} {c.contact_last_name or ''}".strip()

    if payload.email is not None:
        c.email = payload.email.strip() if payload.email else None
    if payload.mobile_country_code is not None:
        c.mobile_country_code = payload.mobile_country_code.strip() if payload.mobile_country_code else None
    if payload.mobile_number is not None:
        c.mobile_number = payload.mobile_number.strip() if payload.mobile_number else None

    if c.mobile_number:
        if c.mobile_country_code:
            c.phone = f"{c.mobile_country_code} {c.mobile_number}".strip()
        else:
            c.phone = c.mobile_number

    if payload.billing_address is not None:
        c.billing_address = payload.billing_address
        c.billing_address_1 = payload.billing_address

    if payload.city is not None:
        c.city = payload.city.strip() if payload.city else None
    if payload.state is not None:
        c.state = payload.state.strip() if payload.state else None
    if payload.zip_code is not None:
        c.zip_code = payload.zip_code.strip() if payload.zip_code else None
    if payload.country is not None:
        c.country = payload.country.strip() if payload.country else None

    if payload.same_as_billing is not None:
        c.same_as_billing = payload.same_as_billing

    if c.same_as_billing:
        c.shipping_address = c.billing_address
        c.shipping_address_1 = c.billing_address
        c.shipping_city = c.city
        c.shipping_state = c.state
        c.shipping_zip = c.zip_code
        c.shipping_country = c.country
    else:
        if payload.shipping_address is not None:
            c.shipping_address = payload.shipping_address
            c.shipping_address_1 = payload.shipping_address
        if payload.shipping_city is not None:
            c.shipping_city = payload.shipping_city.strip() if payload.shipping_city else None
        if payload.shipping_state is not None:
            c.shipping_state = payload.shipping_state.strip() if payload.shipping_state else None
        if payload.shipping_zip is not None:
            c.shipping_zip = payload.shipping_zip.strip() if payload.shipping_zip else None
        if payload.shipping_country is not None:
            c.shipping_country = payload.shipping_country.strip() if payload.shipping_country else None

    if payload.notes is not None:
        c.notes = payload.notes

    db.commit()
    db.refresh(c)
    return _format_customer_dict(c)


@router.delete("/{customer_id}")
def delete_customer(
    customer_id: str,
    db: Session = Depends(get_db_session)
):
    try:
        uid = uuid.UUID(customer_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Customer ID format")

    c = db.get(Customer, uid)
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")

    # Check if invoices exist for this customer
    invoice_count = db.query(Invoice).filter(Invoice.customer_id == uid).count()
    if invoice_count > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete customer because {invoice_count} invoice(s) are linked to this customer."
        )

    db.delete(c)
    db.commit()
    return {"message": "Customer deleted successfully", "id": customer_id}
