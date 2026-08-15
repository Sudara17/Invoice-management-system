from typing import Optional
from sqlalchemy.orm import Session
from app.repositories.invoice_repository import InvoiceRepository
from app.schemas.invoice_schema import InvoiceListResponse, InvoiceListItem, InvoiceDetail, InvoiceCreate, InvoiceUpdate
from app.schemas.invoice_schema import InvoiceCreateItem, InvoiceBrandingUpdate
from app.models.invoice import Invoice
from fastapi import HTTPException
from datetime import date


class InvoiceService:
    @staticmethod
    def list_invoices(db: Session, **kwargs) -> InvoiceListResponse:
        page = int(kwargs.pop("page", 1))
        per_page = int(kwargs.pop("per_page", 10))
        items, total = InvoiceRepository.get_invoices(db, page=page, per_page=per_page, **kwargs)

        list_items = [
            InvoiceListItem(
                id=inv.id,
                invoice_number=inv.invoice_number,
                invoice_date=inv.invoice_date,
                customer_name=getattr(inv.customer, "customer_name", None) if inv.customer else None,
                gstin=getattr(inv.gstin, "gstin", None) if inv.gstin else None,
                taxable_amount=inv.taxable_amount,
                total_tax=inv.total_tax,
                grand_total=inv.grand_total,
                status=inv.status.value if hasattr(inv.status, "value") else str(inv.status),
            )
            for inv in items
        ]

        return InvoiceListResponse(items=list_items, total=total, page=page, per_page=per_page)

    @staticmethod
    def get_invoice(db: Session, invoice_id: str) -> InvoiceDetail | None:
        inv = InvoiceRepository.get_invoice(db, invoice_id)
        if not inv:
            return None

        return InvoiceDetail(
            id=inv.id,
            invoice_number=inv.invoice_number,
            invoice_date=inv.invoice_date,
            due_date=inv.due_date,
            reference_number=inv.reference_number,
            cin_number=inv.cin_number,
            business_profile=inv.business_profile,
            gstin=getattr(inv.gstin, "gstin", None) if inv.gstin else None,
            customer=inv.customer,
            status=inv.status.value if hasattr(inv.status, "value") else str(inv.status),
            notes=inv.notes,
            terms=inv.terms,
            position_title=inv.position_title,
            candidate_name=inv.candidate_name,
            subtotal=inv.subtotal,
            discount_amount=inv.discount_amount,
            taxable_amount=inv.taxable_amount,
            cgst_amount=inv.cgst_amount,
            sgst_amount=inv.sgst_amount,
            igst_amount=inv.igst_amount,
            total_tax=inv.total_tax,
            round_off=inv.round_off,
            grand_total=inv.grand_total,
            branding=inv.branding,
            
            # Map snapshot fields
            company_name=inv.company_name,
            company_pan_number=inv.company_pan_number,
            company_gstin=inv.company_gstin,
            company_cin_number=inv.company_cin_number,
            company_email=inv.company_email,
            company_phone=inv.company_phone,
            company_address_1=inv.company_address_1,
            company_address_2=inv.company_address_2,
            company_city=inv.company_city,
            company_state=inv.company_state,
            company_country=inv.company_country,
            company_zip_code=inv.company_zip_code,
            

            customer_name=inv.customer_name,
            customer_gstin=inv.customer_gstin,
            customer_pan_number=inv.customer_pan_number,
            customer_email=inv.customer_email,
            customer_phone=inv.customer_phone,
            
            same_as_billing=inv.same_as_billing,
            
            billing_address_1=inv.billing_address_1,
            billing_address_2=inv.billing_address_2,
            billing_city=inv.billing_city,
            billing_state=inv.billing_state,
            billing_country=inv.billing_country,
            billing_zip_code=inv.billing_zip_code,
            
            shipping_address_1=inv.shipping_address_1,
            shipping_address_2=inv.shipping_address_2,
            shipping_city=inv.shipping_city,
            shipping_state=inv.shipping_state,
            shipping_country=inv.shipping_country,
            shipping_zip_code=inv.shipping_zip_code,
            
            bank_account_holder=inv.bank_account_holder,
            bank_account_number=inv.bank_account_number,
            bank_ifsc_code=inv.bank_ifsc_code,
            bank_name=inv.bank_name,
            bank_branch_name=inv.bank_branch_name,
            
            items=[
                {
                    "item_id": it.item_id,
                    "description": it.description,
                    "hsn_sac": it.hsn_sac,
                    "quantity": float(it.quantity) if it.quantity is not None else None,
                    "unit": it.unit,
                    "rate": float(it.rate) if it.rate is not None else None,
                    "discount_percentage": float(it.discount_percentage) if it.discount_percentage is not None else None,
                    "gst_percentage": float(it.gst_percentage) if it.gst_percentage is not None else None,
                    "discount_amount": float(it.discount_amount) if it.discount_amount is not None else None,
                    "taxable_amount": float(it.taxable_amount) if it.taxable_amount is not None else None,
                    "cgst": float(it.cgst) if it.cgst is not None else None,
                    "sgst": float(it.sgst) if it.sgst is not None else None,
                    "igst": float(it.igst) if it.igst is not None else None,
                    "line_total": float(it.line_total) if it.line_total is not None else None,
                }
                for it in inv.invoice_items
            ],
        )

    @staticmethod
    def delete_invoice(db: Session, invoice_id: str) -> bool:
        inv = InvoiceRepository.get_invoice(db, invoice_id)
        if not inv:
            return False
        InvoiceRepository.soft_delete(db, inv)
        return True

    @staticmethod
    def create_invoice(db: Session, payload: dict):
        status = payload.get("status", "draft")

        if status == "draft":
            if not payload.get("business_profile_id"):
                raise HTTPException(status_code=400, detail="Business profile is required for draft")
            if not payload.get("customer_id"):
                raise HTTPException(status_code=400, detail="Customer is required for draft")
            if not payload.get("items") or len(payload.get("items")) == 0:
                raise HTTPException(status_code=400, detail="At least one item is required for draft")
        else:
            try:
                inv = InvoiceCreate(**payload)
            except Exception as e:
                raise HTTPException(status_code=400, detail=str(e))

            if inv.due_date and inv.due_date < inv.invoice_date:
                raise HTTPException(status_code=400, detail="Due date cannot be earlier than invoice date")

            existing = InvoiceRepository.get_by_invoice_number(db, str(inv.invoice_number))
            if existing:
                raise HTTPException(status_code=400, detail="Invoice number already exists")

            if not inv.items or len(inv.items) == 0:
                raise HTTPException(status_code=400, detail="At least one invoice item is required")

            for it in inv.items:
                if it.quantity is None or it.quantity <= 0:
                    raise HTTPException(status_code=400, detail="Item quantity must be greater than 0")
                if it.rate is None or it.rate < 0:
                    raise HTTPException(status_code=400, detail="Item rate must be >= 0")
                if it.gst_percentage is not None and (it.gst_percentage < 0 or it.gst_percentage > 100):
                    raise HTTPException(status_code=400, detail="GST percentage must be between 0 and 100")
                if it.discount_percentage is not None and (it.discount_percentage < 0 or it.discount_percentage > 100):
                    raise HTTPException(status_code=400, detail="Discount percentage must be between 0 and 100")

        from app.models.business_profile import BusinessProfile
        from app.models.customer import Customer
        from app.models.gstin import GSTIN
        from app.models.bank_detail import BankDetail
        
        import uuid
        def _safe_uuid(val):
            if isinstance(val, str):
                try:
                    return uuid.UUID(val)
                except ValueError:
                    return None
            return val

        # Populate snapshot data from related tables if not provided in payload
        if payload.get("business_profile_id") and not payload.get("company_name"):
            bp_id = _safe_uuid(payload["business_profile_id"])
            bp = db.get(BusinessProfile, bp_id) if bp_id else None
            if bp:
                payload["company_name"] = bp.business_name
                payload["company_pan_number"] = bp.pan_number
                payload["company_cin_number"] = getattr(bp, "cin_number", None)
                payload["company_email"] = bp.email
                payload["company_phone"] = bp.phone
                
                # Snapshot the current address from business profile
                if not payload.get("company_address_1"):
                    payload["company_address_1"] = bp.address_line_1
                    payload["company_address_2"] = bp.address_line_2
                    payload["company_city"] = bp.city
                    payload["company_state"] = bp.state
                    payload["company_country"] = bp.country
                    payload["company_zip_code"] = bp.zip_code
                
        if payload.get("gstin_id") and not payload.get("company_gstin"):
            g_id = _safe_uuid(payload["gstin_id"])
            g = db.get(GSTIN, g_id) if g_id else None
            if g:
                payload["company_gstin"] = g.gstin
                
        if payload.get("customer_id") and not payload.get("customer_name"):
            c_id = _safe_uuid(payload["customer_id"])
            cust = db.get(Customer, c_id) if c_id else None
            if cust:
                payload["customer_name"] = cust.customer_name
                payload["customer_gstin"] = cust.gstin
                payload["customer_pan_number"] = cust.pan_number
                payload["customer_email"] = cust.email
                payload["customer_phone"] = cust.phone
                
                # If billing/shipping not in payload, take from customer
                if not payload.get("billing_address_1"):
                    payload["billing_address_1"] = cust.billing_address_1
                    payload["billing_address_2"] = cust.billing_address_2
                    payload["billing_city"] = cust.city
                    payload["billing_state"] = cust.state
                    payload["billing_country"] = cust.country
                    payload["billing_zip_code"] = cust.zip_code
                    
                if payload.get("same_as_billing"):
                    payload["shipping_address_1"] = payload.get("billing_address_1")
                    payload["shipping_address_2"] = payload.get("billing_address_2")
                    payload["shipping_city"] = payload.get("billing_city")
                    payload["shipping_state"] = payload.get("billing_state")
                    payload["shipping_country"] = payload.get("billing_country")
                    payload["shipping_zip_code"] = payload.get("billing_zip_code")
                elif not payload.get("shipping_address_1"):
                    payload["shipping_address_1"] = cust.shipping_address_1
                    payload["shipping_address_2"] = cust.shipping_address_2
                    payload["shipping_city"] = cust.shipping_city
                    payload["shipping_state"] = cust.shipping_state
                    payload["shipping_country"] = cust.shipping_country
                    payload["shipping_zip_code"] = cust.shipping_zip

        # Populate bank snapshot from related BankDetail
        if payload.get("business_profile_id") and not payload.get("bank_account_number"):
            bp_id = _safe_uuid(payload["business_profile_id"])
            bank = db.query(BankDetail).filter(BankDetail.business_profile_id == bp_id).first() if bp_id else None
            if bank:
                payload["bank_account_holder"] = bank.account_holder
                payload["bank_account_number"] = bank.account_number
                payload["bank_ifsc_code"] = bank.ifsc_code
                payload["bank_name"] = bank.bank_name
                payload["bank_branch_name"] = bank.branch_name

        return InvoiceRepository.create_invoice(db, payload)

    @staticmethod
    def update_invoice(db: Session, invoice_id: str, payload: dict):
        inv = InvoiceRepository.get_invoice(db, invoice_id)
        if not inv:
            raise HTTPException(status_code=404, detail="Invoice not found")

        if payload.get("status") and payload["status"] not in {"draft", "sent", "paid", "overdue", "cancelled", "partially_paid"}:
            raise HTTPException(status_code=400, detail="Invalid invoice status")

        if payload.get("due_date") and payload.get("invoice_date") and payload.get("due_date") < payload.get("invoice_date"):
            raise HTTPException(status_code=400, detail="Due date cannot be earlier than invoice date")

        from app.models.business_profile import BusinessProfile
        from app.models.customer import Customer
        from app.models.gstin import GSTIN
        from app.models.bank_detail import BankDetail

        import uuid
        def _safe_uuid(val):
            if isinstance(val, str):
                try:
                    return uuid.UUID(val)
                except ValueError:
                    return None
            return val

        # Same fallback logic as create for safety
        if payload.get("business_profile_id") and not payload.get("company_name"):
            bp_id = _safe_uuid(payload["business_profile_id"])
            bp = db.get(BusinessProfile, bp_id) if bp_id else None
            if bp:
                payload["company_name"] = bp.business_name
                payload["company_pan_number"] = bp.pan_number
                payload["company_cin_number"] = getattr(bp, "cin_number", None)
                payload["company_email"] = bp.email
                payload["company_phone"] = bp.phone

        if payload.get("gstin_id") and not payload.get("company_gstin"):
            g_id = _safe_uuid(payload["gstin_id"])
            g = db.get(GSTIN, g_id) if g_id else None
            if g:
                payload["company_gstin"] = g.gstin

        if payload.get("customer_id") and not payload.get("customer_name"):
            c_id = _safe_uuid(payload["customer_id"])
            cust = db.get(Customer, c_id) if c_id else None
            if cust:
                payload["customer_name"] = cust.customer_name
                payload["customer_gstin"] = cust.gstin
                payload["customer_pan_number"] = cust.pan_number
                payload["customer_email"] = cust.email
                payload["customer_phone"] = cust.phone
                
        if payload.get("same_as_billing"):
            payload["shipping_address_1"] = payload.get("billing_address_1")
            payload["shipping_address_2"] = payload.get("billing_address_2")
            payload["shipping_city"] = payload.get("billing_city")
            payload["shipping_state"] = payload.get("billing_state")
            payload["shipping_country"] = payload.get("billing_country")
            payload["shipping_zip_code"] = payload.get("billing_zip_code")

        return InvoiceRepository.update_invoice(db, inv, payload)

    @staticmethod
    def save_branding(db: Session, invoice_id: str, branding_payload: dict):
        inv = InvoiceRepository.get_invoice(db, invoice_id)
        if not inv:
            raise HTTPException(status_code=404, detail="Invoice not found")
        return InvoiceRepository.upsert_branding(db, inv, branding_payload)

    @staticmethod
    def get_branding(db: Session, invoice_id: str):
        inv = InvoiceRepository.get_invoice(db, invoice_id)
        if not inv:
            return None
        return InvoiceRepository.get_branding(db, inv)
