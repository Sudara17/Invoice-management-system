from datetime import date
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel
import uuid


class BankDetail(BaseModel):
    bank_name: str
    branch_name: Optional[str]
    account_holder: str
    account_number: str
    ifsc_code: Optional[str]

    class Config:
        from_attributes = True


class BusinessProfileDetail(BaseModel):
    id: uuid.UUID
    business_name: str
    address_line_1: Optional[str]
    address_line_2: Optional[str]
    city: Optional[str]
    state: Optional[str]
    country: Optional[str]
    zip_code: Optional[str]
    logo_path: Optional[str]
    bank_details: Optional[List[BankDetail]] = []

    class Config:
        from_attributes = True


class CustomerDetail(BaseModel):
    id: uuid.UUID
    customer_name: str
    gstin: Optional[str]
    billing_address_1: Optional[str]
    billing_address_2: Optional[str]
    shipping_address_1: Optional[str]
    shipping_address_2: Optional[str]
    city: Optional[str]
    state: Optional[str]
    country: Optional[str]
    zip_code: Optional[str]
    notes: Optional[str]

    class Config:
        from_attributes = True


class CustomerUpdate(BaseModel):
    billing_address_1: Optional[str]
    billing_address_2: Optional[str]
    shipping_address_1: Optional[str]
    shipping_address_2: Optional[str]
    city: Optional[str]
    state: Optional[str]
    country: Optional[str]
    zip_code: Optional[str]
    gstin: Optional[str]

    class Config:
        from_attributes = True

class InvoiceBrandingDetail(BaseModel):
    logo_path: Optional[str]
    strip_color: Optional[str]
    text_color: Optional[str]
    background_color: Optional[str]

    class Config:
        from_attributes = True


class InvoiceItemDetail(BaseModel):
    item_id: Optional[uuid.UUID]
    description: Optional[str]
    hsn_sac: Optional[str]
    quantity: Optional[float]
    unit: Optional[str]
    rate: Optional[float]
    discount_percentage: Optional[float]
    gst_percentage: Optional[float]
    discount_amount: Optional[float]
    taxable_amount: Optional[float]
    cgst: Optional[float]
    sgst: Optional[float]
    igst: Optional[float]
    line_total: Optional[float]

    class Config:
        from_attributes = True


class InvoiceListItem(BaseModel):
    id: uuid.UUID
    invoice_number: str
    invoice_date: date
    customer_name: Optional[str]
    gstin: Optional[str]
    taxable_amount: Optional[Decimal]
    total_tax: Optional[Decimal]
    grand_total: Optional[Decimal]
    status: str

    class Config:
        from_attributes = True


class InvoiceListResponse(BaseModel):
    items: list[InvoiceListItem]
    total: int
    page: int
    per_page: int


class InvoiceDetail(BaseModel):
    id: uuid.UUID
    invoice_number: str
    invoice_date: date
    due_date: Optional[date]
    reference_number: Optional[str]
    cin_number: Optional[str]
    business_profile: Optional[BusinessProfileDetail]
    gstin: Optional[str]
    customer: Optional[CustomerDetail]
    status: str
    notes: Optional[str]
    terms: Optional[str]
    position_title: Optional[str] = None
    candidate_name: Optional[str] = None
    subtotal: Optional[Decimal]
    discount_amount: Optional[Decimal]
    taxable_amount: Optional[Decimal]
    cgst_amount: Optional[Decimal]
    sgst_amount: Optional[Decimal]
    igst_amount: Optional[Decimal]
    total_tax: Optional[Decimal]
    round_off: Optional[Decimal]
    grand_total: Optional[Decimal]
    branding: Optional[InvoiceBrandingDetail]
    items: List[InvoiceItemDetail] = []
    
    # Snapshot fields
    company_name: Optional[str] = None
    company_pan_number: Optional[str] = None
    company_gstin: Optional[str] = None
    company_cin_number: Optional[str] = None
    company_email: Optional[str] = None
    company_phone: Optional[str] = None
    
    company_address_1: Optional[str] = None
    company_address_2: Optional[str] = None
    company_city: Optional[str] = None
    company_state: Optional[str] = None
    company_country: Optional[str] = None
    company_zip_code: Optional[str] = None
    
    customer_name: Optional[str] = None
    customer_gstin: Optional[str] = None
    customer_pan_number: Optional[str] = None
    customer_email: Optional[str] = None
    customer_phone: Optional[str] = None
    
    same_as_billing: Optional[bool] = None
    
    billing_address_1: Optional[str] = None
    billing_address_2: Optional[str] = None
    billing_city: Optional[str] = None
    billing_state: Optional[str] = None
    billing_country: Optional[str] = None
    billing_zip_code: Optional[str] = None
    
    shipping_address_1: Optional[str] = None
    shipping_address_2: Optional[str] = None
    shipping_city: Optional[str] = None
    shipping_state: Optional[str] = None
    shipping_country: Optional[str] = None
    shipping_zip_code: Optional[str] = None
    
    bank_account_holder: Optional[str] = None
    bank_account_number: Optional[str] = None
    bank_ifsc_code: Optional[str] = None
    bank_name: Optional[str] = None
    bank_branch_name: Optional[str] = None

    class Config:
        from_attributes = True


class InvoiceCreateItem(BaseModel):
    item_id: Optional[uuid.UUID] = None
    description: Optional[str] = None
    hsn_sac: Optional[str] = None
    quantity: Optional[float] = None
    unit: Optional[str] = None
    rate: Optional[float] = None
    discount_percentage: Optional[float] = None
    gst_percentage: Optional[float] = None


class BankDetailUpdate(BaseModel):
    account_number: str
    ifsc_code: Optional[str]
    bank_name: str
    branch_name: Optional[str]

    class Config:
        from_attributes = True

class InvoiceCreate(BaseModel):
    business_profile_id: uuid.UUID
    gstin_id: uuid.UUID
    invoice_number: str
    invoice_date: date
    due_date: Optional[date] = None
    reference_number: Optional[str] = None
    cin_number: Optional[str] = None
    position_title: Optional[str] = None
    candidate_name: Optional[str] = None
    customer_id: uuid.UUID
    notes: Optional[str] = None
    terms: Optional[str] = None
    status: Optional[str] = None
    items: list[InvoiceCreateItem]
    customer_update: Optional[CustomerUpdate] = None
    bank_details_update: Optional[BankDetailUpdate] = None
    
    # Optional explicitly provided snapshot fields (fallback to DB lookup during create)
    same_as_billing: Optional[bool] = None
    
    billing_address_1: Optional[str] = None
    billing_address_2: Optional[str] = None
    billing_city: Optional[str] = None
    billing_state: Optional[str] = None
    billing_country: Optional[str] = None
    billing_zip_code: Optional[str] = None
    
    shipping_address_1: Optional[str] = None
    shipping_address_2: Optional[str] = None
    shipping_city: Optional[str] = None
    shipping_state: Optional[str] = None
    shipping_country: Optional[str] = None
    shipping_zip_code: Optional[str] = None
    
    bank_account_holder: Optional[str] = None
    bank_account_number: Optional[str] = None
    bank_ifsc_code: Optional[str] = None
    bank_name: Optional[str] = None
    bank_branch_name: Optional[str] = None

    class Config:
        from_attributes = True


class InvoiceUpdate(InvoiceCreate):
    status: Optional[str] = None


class InvoiceBrandingUpdate(BaseModel):
    strip_color: Optional[str]
    text_color: Optional[str]
    background_color: Optional[str]

    class Config:
        from_attributes = True
