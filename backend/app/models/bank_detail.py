import uuid
from typing import Optional

from sqlalchemy import Boolean, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import AuditMixin, TimestampMixin


class BankDetail(Base, TimestampMixin, AuditMixin):
    __tablename__ = "bank_details"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    business_profile_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("business_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    gstin_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("gstins.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    bank_name: Mapped[str] = mapped_column(String(255), nullable=False)
    branch_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    account_holder: Mapped[str] = mapped_column(String(255), nullable=False)
    account_number: Mapped[str] = mapped_column(String(64), nullable=False)
    ifsc_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    swift_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    upi_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    is_default: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    show_in_sales_invoice: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    show_in_proforma_invoice: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")

    business_profile = relationship("BusinessProfile", back_populates="bank_details")
    gstin = relationship("GSTIN", back_populates="bank_details")
