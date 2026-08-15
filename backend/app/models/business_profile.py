import uuid
from typing import Optional

from sqlalchemy import String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import AuditMixin, TimestampMixin


class BusinessProfile(Base, TimestampMixin, AuditMixin):
    __tablename__ = "business_profiles"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    business_name: Mapped[str] = mapped_column(String(255), nullable=False)
    contact_person: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    contact_first_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    contact_last_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True, index=True)
    phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    mobile_country_code: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    mobile_number: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    website: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    pan_number: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    cin_number: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    address_line_1: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    address_line_2: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    state: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    country: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    zip_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    logo_path: Mapped[Optional[str]] = mapped_column(String(1024), nullable=True)

    gstins = relationship("GSTIN", back_populates="business_profile", cascade="all, delete-orphan")
    bank_details = relationship("BankDetail", back_populates="business_profile", cascade="all, delete-orphan")
    invoice_settings = relationship(
        "InvoiceSetting",
        back_populates="business_profile",
        uselist=False,
        cascade="all, delete-orphan",
    )
    invoices = relationship("Invoice", back_populates="business_profile", cascade="all, delete-orphan")
