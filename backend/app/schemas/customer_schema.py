from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, EmailStr


class CustomerBase(BaseModel):
    customer_name: str = Field(..., min_length=1, description="Customer name is required")
    gstin: Optional[str] = None
    pan_number: Optional[str] = None
    contact_first_name: Optional[str] = None
    contact_last_name: Optional[str] = None
    contact_person: Optional[str] = None
    email: Optional[str] = None
    mobile_country_code: Optional[str] = None
    mobile_number: Optional[str] = None
    phone: Optional[str] = None
    billing_address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    country: Optional[str] = None
    same_as_billing: Optional[bool] = True
    shipping_address: Optional[str] = None
    shipping_city: Optional[str] = None
    shipping_state: Optional[str] = None
    shipping_zip: Optional[str] = None
    shipping_country: Optional[str] = None
    notes: Optional[str] = None


class CustomerCreate(CustomerBase):
    pass


class CustomerUpdate(BaseModel):
    customer_name: Optional[str] = None
    gstin: Optional[str] = None
    pan_number: Optional[str] = None
    contact_first_name: Optional[str] = None
    contact_last_name: Optional[str] = None
    contact_person: Optional[str] = None
    email: Optional[str] = None
    mobile_country_code: Optional[str] = None
    mobile_number: Optional[str] = None
    phone: Optional[str] = None
    billing_address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    country: Optional[str] = None
    same_as_billing: Optional[bool] = None
    shipping_address: Optional[str] = None
    shipping_city: Optional[str] = None
    shipping_state: Optional[str] = None
    shipping_zip: Optional[str] = None
    shipping_country: Optional[str] = None
    notes: Optional[str] = None


class CustomerResponse(CustomerBase):
    id: str

    model_config = ConfigDict(from_attributes=True)
