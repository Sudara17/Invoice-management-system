import uuid
from typing import Optional

from sqlalchemy import Numeric, String, Text, CheckConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import AuditMixin, TimestampMixin


class Item(Base, TimestampMixin, AuditMixin):
    __tablename__ = "items"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    item_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    hsn_sac: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    unit: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    unit_price: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    gst_percentage: Mapped[Optional[Numeric]] = mapped_column(Numeric(5, 2), nullable=True)
    discount_percentage: Mapped[Optional[Numeric]] = mapped_column(Numeric(5, 2), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    invoice_items = relationship("InvoiceItem", back_populates="item")

    __table_args__ = (
        CheckConstraint("unit_price >= 0", name="ck_items_unit_price_positive"),
        CheckConstraint("gst_percentage >= 0", name="ck_items_gst_percentage_positive"),
        CheckConstraint("gst_percentage <= 100", name="ck_items_gst_percentage_max"),
        CheckConstraint("discount_percentage >= 0", name="ck_items_discount_percentage_positive"),
        CheckConstraint("discount_percentage <= 100", name="ck_items_discount_percentage_max"),
    )
