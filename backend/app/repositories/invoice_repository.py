from datetime import datetime
from typing import Optional, Tuple
from sqlalchemy import select, func, desc, asc
from sqlalchemy.orm import Session
from app.models.invoice import Invoice
from app.models.customer import Customer
from app.models.gstin import GSTIN
from app.models.invoice_branding import InvoiceBranding
from app.models.invoice_item import InvoiceItem

import uuid
from datetime import datetime

def _to_uuid(val):
    if not val:
        return None
    if isinstance(val, str):
        try:
            return uuid.UUID(val)
        except ValueError:
            return None
    return val

class InvoiceRepository:
    @staticmethod
    def get_invoices(
        db: Session,
        search: Optional[str] = None,
        status: Optional[str] = None,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None,
        customer_id: Optional[str] = None,
        gstin_id: Optional[str] = None,
        sort_by: str = "invoice_date",
        sort_dir: str = "desc",
        page: int = 1,
        per_page: int = 10,
    ) -> Tuple[list[Invoice], int]:
        q = select(Invoice).where(Invoice.is_active == True)

        if search:
            like = f"%{search}%"
            q = q.filter(
                (Invoice.invoice_number.ilike(like))
                | (Invoice.reference_number.ilike(like))
            )

        if status:
            q = q.filter(Invoice.status == status)

        if start_date:
            q = q.filter(Invoice.invoice_date >= start_date)

        if end_date:
            q = q.filter(Invoice.invoice_date <= end_date)

        if customer_id:
            q = q.filter(Invoice.customer_id == customer_id)

        if gstin_id:
            q = q.filter(Invoice.gstin_id == gstin_id)

        total = db.execute(select(func.count()).select_from(q.subquery())).scalar_one()

        order_col = getattr(Invoice, sort_by, Invoice.invoice_date)
        order = desc(order_col) if sort_dir.lower() == "desc" else asc(order_col)
        q = q.order_by(order)

        offset = (page - 1) * per_page
        q = q.offset(offset).limit(per_page)

        results = db.execute(q).scalars().all()
        for inv in results:
            _ = inv.customer
            _ = inv.gstin
            _ = inv.branding

        return results, total

    @staticmethod
    def get_invoice(db: Session, invoice_id: str) -> Optional[Invoice]:
        import uuid
        try:
            uid = uuid.UUID(invoice_id) if isinstance(invoice_id, str) else invoice_id
        except ValueError:
            return None
        inv = db.get(Invoice, uid)
        if inv:
            _ = inv.customer
            _ = inv.gstin
            _ = inv.branding
            _ = inv.invoice_items
        return inv

    @staticmethod
    def get_by_invoice_number(db: Session, invoice_number: str) -> Optional[Invoice]:
        return db.query(Invoice).filter(Invoice.invoice_number == invoice_number, Invoice.is_active == True).first()

    @staticmethod
    def soft_delete(db: Session, invoice: Invoice) -> None:
        db.delete(invoice)
        db.commit()

    @staticmethod
    def create_invoice(db: Session, invoice_data: dict) -> Invoice:
        from app.services.invoice_calculation_service import calculate_invoice
        import uuid

        def _to_uuid(val):
            if not val:
                return None
            if isinstance(val, str):
                return uuid.UUID(val)
            return val

        calc = calculate_invoice(db, invoice_data, round_off_enabled=invoice_data.get("round_off_enabled", False))
        
        customer_update = invoice_data.get("customer_update")
        if customer_update and invoice_data.get("customer_id"):
            c_id = _to_uuid(invoice_data["customer_id"])
            cust = db.get(Customer, c_id)
            if cust:
                for k, v in customer_update.items():
                    if v is not None:
                        setattr(cust, k, v)
                db.add(cust)

        bank_update = invoice_data.get("bank_details_update")
        if bank_update and invoice_data.get("business_profile_id"):
            bp_id = _to_uuid(invoice_data["business_profile_id"])
            from app.models.bank_detail import BankDetail
            existing_bank = db.query(BankDetail).filter(BankDetail.business_profile_id == bp_id).first()
            if existing_bank:
                for k, v in bank_update.items():
                    if v is not None:
                        setattr(existing_bank, k, v)
                db.add(existing_bank)
            else:
                new_bank = BankDetail(
                    business_profile_id=bp_id,
                    bank_name=bank_update.get("bank_name"),
                    branch_name=bank_update.get("branch_name"),
                    account_number=bank_update.get("account_number"),
                    ifsc_code=bank_update.get("ifsc_code"),
                    account_holder=invoice_data.get("business_name", "Business"),
                )
                db.add(new_bank)

        from datetime import date
        def _parse_date(d):
            if not d:
                return None
            if isinstance(d, str):
                try:
                    return date.fromisoformat(d[:10])
                except ValueError:
                    return None
            return d

        inv = Invoice(
            invoice_number=invoice_data.get("invoice_number"),
            business_profile_id=_to_uuid(invoice_data.get("business_profile_id")),
            gstin_id=_to_uuid(invoice_data.get("gstin_id")),
            customer_id=_to_uuid(invoice_data.get("customer_id")),
            invoice_date=_parse_date(invoice_data.get("invoice_date")),
            due_date=_parse_date(invoice_data.get("due_date")),
            reference_number=invoice_data.get("reference_number"),
            cin_number=invoice_data.get("cin_number"),
            notes=invoice_data.get("notes"),
            terms=invoice_data.get("terms"),
            position_title=invoice_data.get("position_title"),
            candidate_name=invoice_data.get("candidate_name"),
            status=invoice_data.get("status", "draft"),
            subtotal=calc["totals"]["subtotal"],
            discount_amount=calc["totals"]["discount_total"],
            taxable_amount=calc["totals"]["taxable_amount"],
            cgst_amount=calc["totals"]["cgst_total"],
            sgst_amount=calc["totals"]["sgst_total"],
            igst_amount=calc["totals"]["igst_total"],
            total_tax=calc["totals"]["total_tax"],
            round_off=calc["totals"]["round_off"],
            grand_total=calc["totals"]["grand_total"],
            
            # Populate snapshot fields directly from invoice_data
            same_as_billing=invoice_data.get("same_as_billing"),
            billing_address_1=invoice_data.get("billing_address_1"),
            billing_address_2=invoice_data.get("billing_address_2"),
            billing_city=invoice_data.get("billing_city"),
            billing_state=invoice_data.get("billing_state"),
            billing_country=invoice_data.get("billing_country"),
            billing_zip_code=invoice_data.get("billing_zip_code"),
            shipping_address_1=invoice_data.get("shipping_address_1"),
            shipping_address_2=invoice_data.get("shipping_address_2"),
            shipping_city=invoice_data.get("shipping_city"),
            shipping_state=invoice_data.get("shipping_state"),
            shipping_country=invoice_data.get("shipping_country"),
            shipping_zip_code=invoice_data.get("shipping_zip_code"),
            bank_account_holder=invoice_data.get("bank_account_holder"),
            bank_account_number=invoice_data.get("bank_account_number"),
            bank_ifsc_code=invoice_data.get("bank_ifsc_code"),
            bank_name=invoice_data.get("bank_name"),
            bank_branch_name=invoice_data.get("bank_branch_name"),
            company_name=invoice_data.get("company_name"),
            company_pan_number=invoice_data.get("company_pan_number"),
            company_gstin=invoice_data.get("company_gstin"),
            company_email=invoice_data.get("company_email"),
            company_phone=invoice_data.get("company_phone"),
            company_cin_number=invoice_data.get("company_cin_number"),
            company_address_1=invoice_data.get("company_address_1"),
            company_address_2=invoice_data.get("company_address_2"),
            company_city=invoice_data.get("company_city"),
            company_state=invoice_data.get("company_state"),
            company_country=invoice_data.get("company_country"),
            company_zip_code=invoice_data.get("company_zip_code"),
            customer_name=invoice_data.get("customer_name"),
            customer_gstin=invoice_data.get("customer_gstin"),
            customer_pan_number=invoice_data.get("customer_pan_number"),
            customer_email=invoice_data.get("customer_email"),
            customer_phone=invoice_data.get("customer_phone"),
        )

        db.add(inv)
        db.flush()

        for it in calc.get("items", []):
            ii = InvoiceItem(
                invoice_id=inv.id,
                item_id=_to_uuid(it.get("item_id")),
                description=it.get("description"),
                hsn_sac=it.get("hsn_sac"),
                quantity=it.get("quantity"),
                unit=it.get("unit"),
                rate=it.get("rate"),
                discount_percentage=it.get("discount_percentage"),
                discount_amount=it.get("discount_amount"),
                gst_percentage=it.get("gst_percentage"),
                taxable_amount=it.get("taxable_amount"),
                cgst=it.get("cgst"),
                sgst=it.get("sgst"),
                igst=it.get("igst"),
                line_total=it.get("line_total"),
            )
            db.add(ii)

        db.commit()
        
        # Copy GSTIN branding
        if inv.gstin_id:
            g = db.get(GSTIN, inv.gstin_id)
            if g and (g.logo_path or g.strip_color):
                from app.models.invoice_branding import InvoiceBranding
                branding = InvoiceBranding(
                    invoice_id=inv.id,
                    logo_path=g.logo_path,
                    strip_color=g.strip_color
                )
                db.add(branding)
                db.commit()
                
        db.refresh(inv)
        return inv

    @staticmethod
    def update_invoice(db: Session, invoice: Invoice, invoice_data: dict) -> Invoice:
        from app.services.invoice_calculation_service import calculate_invoice

        calc = calculate_invoice(db, invoice_data, round_off_enabled=invoice_data.get("round_off_enabled", False))

        customer_update = invoice_data.get("customer_update")
        if customer_update and invoice_data.get("customer_id"):
            import uuid
            c_id = invoice_data["customer_id"]
            if isinstance(c_id, str): c_id = uuid.UUID(c_id)
            cust = db.get(Customer, c_id)
            if cust:
                for k, v in customer_update.items():
                    if v is not None:
                        setattr(cust, k, v)
                db.add(cust)

        from datetime import date
        def _parse_date(d):
            if not d:
                return None
            if isinstance(d, str):
                try:
                    return date.fromisoformat(d[:10])
                except ValueError:
                    return None
            return d

        invoice.invoice_number = invoice_data.get("invoice_number", invoice.invoice_number)
        invoice.invoice_date = _parse_date(invoice_data.get("invoice_date")) or invoice.invoice_date
        invoice.due_date = _parse_date(invoice_data.get("due_date"))
        invoice.reference_number = invoice_data.get("reference_number")
        invoice.cin_number = invoice_data.get("cin_number")
        invoice.position_title = invoice_data.get("position_title")
        invoice.candidate_name = invoice_data.get("candidate_name")
        invoice.customer_id = invoice_data.get("customer_id", invoice.customer_id)
        invoice.gstin_id = invoice_data.get("gstin_id", invoice.gstin_id)
        invoice.business_profile_id = invoice_data.get("business_profile_id", invoice.business_profile_id)
        invoice.notes = invoice_data.get("notes")
        invoice.terms = invoice_data.get("terms")
        invoice.status = invoice_data.get("status", invoice.status)
        invoice.subtotal = calc["totals"]["subtotal"]
        invoice.discount_amount = calc["totals"]["discount_total"]
        invoice.taxable_amount = calc["totals"]["taxable_amount"]
        invoice.cgst_amount = calc["totals"]["cgst_total"]
        invoice.sgst_amount = calc["totals"]["sgst_total"]
        invoice.igst_amount = calc["totals"]["igst_total"]
        invoice.total_tax = calc["totals"]["total_tax"]
        invoice.round_off = calc["totals"]["round_off"]
        invoice.grand_total = calc["totals"]["grand_total"]
        
        invoice.same_as_billing = invoice_data.get("same_as_billing", invoice.same_as_billing)
        invoice.billing_address_1 = invoice_data.get("billing_address_1", invoice.billing_address_1)
        invoice.billing_address_2 = invoice_data.get("billing_address_2", invoice.billing_address_2)
        invoice.billing_city = invoice_data.get("billing_city", invoice.billing_city)
        invoice.billing_state = invoice_data.get("billing_state", invoice.billing_state)
        invoice.billing_country = invoice_data.get("billing_country", invoice.billing_country)
        invoice.billing_zip_code = invoice_data.get("billing_zip_code", invoice.billing_zip_code)
        
        invoice.shipping_address_1 = invoice_data.get("shipping_address_1", invoice.shipping_address_1)
        invoice.shipping_address_2 = invoice_data.get("shipping_address_2", invoice.shipping_address_2)
        invoice.shipping_city = invoice_data.get("shipping_city", invoice.shipping_city)
        invoice.shipping_state = invoice_data.get("shipping_state", invoice.shipping_state)
        invoice.shipping_country = invoice_data.get("shipping_country", invoice.shipping_country)
        invoice.shipping_zip_code = invoice_data.get("shipping_zip_code", invoice.shipping_zip_code)
        
        invoice.bank_account_holder = invoice_data.get("bank_account_holder", invoice.bank_account_holder)
        invoice.bank_account_number = invoice_data.get("bank_account_number", invoice.bank_account_number)
        invoice.bank_ifsc_code = invoice_data.get("bank_ifsc_code", invoice.bank_ifsc_code)
        invoice.bank_name = invoice_data.get("bank_name", invoice.bank_name)
        invoice.bank_branch_name = invoice_data.get("bank_branch_name", invoice.bank_branch_name)
        
        invoice.company_name = invoice_data.get("company_name", invoice.company_name)
        invoice.company_pan_number = invoice_data.get("company_pan_number", invoice.company_pan_number)
        invoice.company_gstin = invoice_data.get("company_gstin", invoice.company_gstin)
        invoice.company_email = invoice_data.get("company_email", invoice.company_email)
        invoice.company_phone = invoice_data.get("company_phone", invoice.company_phone)
        invoice.company_cin_number = invoice_data.get("company_cin_number", invoice.company_cin_number)
        invoice.company_address_1 = invoice_data.get("company_address_1", invoice.company_address_1)
        invoice.company_address_2 = invoice_data.get("company_address_2", invoice.company_address_2)
        invoice.company_city = invoice_data.get("company_city", invoice.company_city)
        invoice.company_state = invoice_data.get("company_state", invoice.company_state)
        invoice.company_country = invoice_data.get("company_country", invoice.company_country)
        invoice.company_zip_code = invoice_data.get("company_zip_code", invoice.company_zip_code)
        
        invoice.customer_name = invoice_data.get("customer_name", invoice.customer_name)
        invoice.customer_gstin = invoice_data.get("customer_gstin", invoice.customer_gstin)
        invoice.customer_pan_number = invoice_data.get("customer_pan_number", invoice.customer_pan_number)
        invoice.customer_email = invoice_data.get("customer_email", invoice.customer_email)
        invoice.customer_phone = invoice_data.get("customer_phone", invoice.customer_phone)

        db.query(InvoiceItem).filter(InvoiceItem.invoice_id == invoice.id).delete(synchronize_session=False)
        for it in calc.get("items", []):
            ii = InvoiceItem(
                invoice_id=invoice.id,
                item_id=None,
                description=it.get("description"),
                hsn_sac=it.get("hsn_sac"),
                quantity=it.get("quantity"),
                unit=it.get("unit"),
                rate=it.get("rate"),
                discount_percentage=it.get("discount_percentage"),
                discount_amount=it.get("discount_amount"),
                gst_percentage=it.get("gst_percentage"),
                taxable_amount=it.get("taxable_amount"),
                cgst=it.get("cgst"),
                sgst=it.get("sgst"),
                igst=it.get("igst"),
                line_total=it.get("line_total"),
            )
            db.add(ii)

        db.add(invoice)
        db.commit()
        db.refresh(invoice)
        return invoice

    @staticmethod
    def upsert_branding(db: Session, invoice: Invoice, branding_data: dict) -> InvoiceBranding:
        branding = invoice.branding
        if not branding:
            branding = InvoiceBranding(invoice_id=invoice.id)
            db.add(branding)
        branding.logo_path = branding_data.get("logo_path", branding.logo_path)
        branding.strip_color = branding_data.get("strip_color", branding.strip_color)
        branding.text_color = branding_data.get("text_color", branding.text_color)
        branding.background_color = branding_data.get("background_color", branding.background_color)
        db.commit()
        db.refresh(branding)
        return branding

    @staticmethod
    def get_branding(db: Session, invoice: Invoice) -> Optional[InvoiceBranding]:
        return invoice.branding
