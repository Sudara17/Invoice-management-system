import uuid
from datetime import date
from typing import Optional

from sqlalchemy import CheckConstraint, Date, Enum, ForeignKey, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enums import InvoiceStatus
from app.models.mixins import AuditMixin, TimestampMixin


class Invoice(Base, TimestampMixin, AuditMixin):
    __tablename__ = "invoices"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    invoice_number: Mapped[str] = mapped_column(String(128), unique=True, nullable=False, index=True)
    business_profile_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("business_profiles.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    gstin_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("gstins.id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    customer_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("customers.id", ondelete="RESTRICT"),
        nullable=True,
        index=True,
    )
    invoice_date: Mapped[date] = mapped_column(Date, nullable=False)
    due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    reference_number: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    cin_number: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    subtotal: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    discount_amount: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    taxable_amount: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    cgst_amount: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    sgst_amount: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    igst_amount: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    total_tax: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    round_off: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    grand_total: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2), nullable=True)
    status: Mapped[InvoiceStatus] = mapped_column(Enum(InvoiceStatus, name="invoice_status", values_callable=lambda obj: [e.value for e in obj]), nullable=False, server_default=InvoiceStatus.DRAFT.value)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    terms: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    position_title: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    candidate_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    # Snapshot Fields
    company_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    company_pan_number: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    company_gstin: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    company_cin_number: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    company_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    company_phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    
    company_address_1: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    company_address_2: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    company_city: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    company_state: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    company_country: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    company_zip_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    
    customer_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    customer_gstin: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    customer_pan_number: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    customer_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    customer_phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    same_as_billing: Mapped[Optional[bool]] = mapped_column(nullable=True)
    
    billing_address_1: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    billing_address_2: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    billing_city: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    billing_state: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    billing_country: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    billing_zip_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    shipping_address_1: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    shipping_address_2: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    shipping_city: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    shipping_state: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    shipping_country: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    shipping_zip_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    bank_account_holder: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    bank_account_number: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    bank_ifsc_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    bank_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    bank_branch_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    business_profile = relationship("BusinessProfile", back_populates="invoices")
    gstin = relationship("GSTIN", back_populates="invoices")
    customer = relationship("Customer", back_populates="invoices")
    invoice_items = relationship("InvoiceItem", back_populates="invoice", cascade="all, delete-orphan")
    branding = relationship("InvoiceBranding", back_populates="invoice", uselist=False, cascade="all, delete-orphan")
    history = relationship("InvoiceHistory", back_populates="invoice", cascade="all, delete-orphan")

    __table_args__ = (
        CheckConstraint("subtotal >= 0", name="ck_invoices_subtotal_positive"),
        CheckConstraint("discount_amount >= 0", name="ck_invoices_discount_amount_positive"),
        CheckConstraint("taxable_amount >= 0", name="ck_invoices_taxable_amount_positive"),
        CheckConstraint("grand_total >= 0", name="ck_invoices_grand_total_positive"),
    )
