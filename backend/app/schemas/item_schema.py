from typing import Optional
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field
from uuid import UUID
from datetime import datetime

class ItemBase(BaseModel):
    item_name: str = Field(..., max_length=255, description="Item Description")
    hsn_sac: Optional[str] = Field(None, max_length=64, description="HSN / SAC Code")
    gst_percentage: Optional[Decimal] = Field(None, ge=0, le=100, description="Tax Rate (%)")
    discount_percentage: Optional[Decimal] = Field(None, ge=0, le=100, description="Discount (%)")
    notes: Optional[str] = Field(None, description="Item Notes")

class ItemCreate(ItemBase):
    pass

class ItemUpdate(ItemBase):
    pass

class ItemResponse(ItemBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
