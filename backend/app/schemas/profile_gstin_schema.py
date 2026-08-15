from pydantic import BaseModel, ConfigDict
from typing import Optional, List
import uuid

class GSTINResponse(BaseModel):
    id: uuid.UUID
    gstin: str
    display_name: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)

class ProfileResponse(BaseModel):
    id: uuid.UUID
    business_name: str
    address_line_1: Optional[str] = None
    address_line_2: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    zip_code: Optional[str] = None
    cin_number: Optional[str] = None
    pan_number: Optional[str] = None
    email: Optional[str] = None
    contact_first_name: Optional[str] = None
    contact_last_name: Optional[str] = None
    mobile_country_code: Optional[str] = None
    mobile_number: Optional[str] = None
    gstins: List[GSTINResponse] = []
    
    model_config = ConfigDict(from_attributes=True)

class ProfileUpdate(BaseModel):
    business_name: str
    address_line_1: Optional[str] = None
    address_line_2: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    zip_code: Optional[str] = None
    cin_number: Optional[str] = None
    pan_number: Optional[str] = None
    email: Optional[str] = None
    contact_first_name: Optional[str] = None
    contact_last_name: Optional[str] = None
    mobile_country_code: Optional[str] = None
    mobile_number: Optional[str] = None

class GSTINCreateUpdate(BaseModel):
    gstin: str
    display_name: str
