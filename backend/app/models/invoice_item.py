import uuid
from typing import Optional

from sqlalchemy import CheckConstraint, ForeignKey, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import AuditMixin, TimestampMixin


class InvoiceItem(Base, TimestampMixin, AuditMixin):
    __tablename__ = "invoice_items"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    invoice_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("invoices.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    item_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("items.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    hsn_sac: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    quantity: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 4), nullable=True)
    unit: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    rate: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    discount_percentage: Mapped[Optional[Numeric]] = mapped_column(Numeric(5, 2), nullable=True)
    discount_amount: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    gst_percentage: Mapped[Optional[Numeric]] = mapped_column(Numeric(5, 2), nullable=True)
    taxable_amount: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    cgst: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    sgst: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    igst: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    line_total: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)

    invoice = relationship("Invoice", back_populates="invoice_items")
    item = relationship("Item", back_populates="invoice_items")

    __table_args__ = (
        CheckConstraint("quantity >= 0", name="ck_invoice_items_quantity_positive"),
        CheckConstraint("rate >= 0", name="ck_invoice_items_rate_positive"),
        CheckConstraint("discount_percentage >= 0", name="ck_invoice_items_discount_percentage_positive"),
        CheckConstraint("gst_percentage >= 0", name="ck_invoice_items_gst_percentage_positive"),
    )
