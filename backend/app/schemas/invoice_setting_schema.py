from pydantic import BaseModel
from typing import Optional

class CINUpdate(BaseModel):
    cin_number: str

class BankDetailsUpdate(BaseModel):
    account_number: str
    ifsc_code: Optional[str] = None
    bank_name: str
    branch_name: Optional[str] = None
    show_in_sales_invoice: bool = False
    show_in_proforma_invoice: bool = False

class BankDetailsResponse(BaseModel):
    id: str
    account_number: str
    ifsc_code: Optional[str]
    bank_name: str
    branch_name: Optional[str]
    show_in_sales_invoice: bool
    show_in_proforma_invoice: bool

    class Config:
        from_attributes = True

class BrandingUpdate(BaseModel):
    strip_color: Optional[str] = None
    logo_path: Optional[str] = None

class BrandingResponse(BaseModel):
    gstin_id: str
    strip_color: Optional[str]
    logo_path: Optional[str]
