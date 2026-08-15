import uuid
from typing import Optional

from sqlalchemy import String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import AuditMixin, TimestampMixin


class Customer(Base, TimestampMixin, AuditMixin):
    __tablename__ = "customers"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    customer_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    company_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    contact_first_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    contact_last_name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    contact_person: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True, index=True)
    mobile_country_code: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    mobile_number: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    gstin: Mapped[Optional[str]] = mapped_column(String(32), nullable=True, index=True)
    pan_number: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    billing_address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    billing_address_1: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    billing_address_2: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    same_as_billing: Mapped[Optional[bool]] = mapped_column(nullable=True, default=True)
    shipping_address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    shipping_address_1: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    shipping_address_2: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    state: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    country: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    zip_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    shipping_city: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    shipping_state: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    shipping_country: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    shipping_zip: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    invoices = relationship("Invoice", back_populates="customer")

