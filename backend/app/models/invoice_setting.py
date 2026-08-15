import uuid
from typing import Optional

from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import AuditMixin, TimestampMixin


class InvoiceSetting(Base, TimestampMixin, AuditMixin):
    __tablename__ = "invoice_settings"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    business_profile_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("business_profiles.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    invoice_prefix: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    invoice_suffix: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    starting_invoice_number: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    default_terms: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    default_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    show_bank_details: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="true")
    show_logo: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="true")
    currency: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    currency_symbol: Mapped[Optional[str]] = mapped_column(String(8), nullable=True)

    business_profile = relationship("BusinessProfile", back_populates="invoice_settings")
