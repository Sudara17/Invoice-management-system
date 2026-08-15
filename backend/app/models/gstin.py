import uuid
from typing import Optional

from sqlalchemy import Boolean, Enum, ForeignKey, Index, String, true
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enums import GSTINRegistrationType
from app.models.mixins import AuditMixin, TimestampMixin


class GSTIN(Base, TimestampMixin, AuditMixin):
    __tablename__ = "gstins"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    business_profile_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("business_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    gstin: Mapped[str] = mapped_column(String(32), unique=True, nullable=False, index=True)
    display_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    registration_type: Mapped[GSTINRegistrationType] = mapped_column(
        Enum(GSTINRegistrationType, name="gstin_registration_type", values_callable=lambda obj: [e.value for e in obj]), nullable=False, server_default=GSTINRegistrationType.REGULAR.value
    )
    is_default: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    cin_number: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    logo_path: Mapped[Optional[str]] = mapped_column(String(1024), nullable=True)
    strip_color: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    business_profile = relationship("BusinessProfile", back_populates="gstins")
    invoices = relationship("Invoice", back_populates="gstin", cascade="all, delete-orphan")
    bank_details = relationship("BankDetail", back_populates="gstin", cascade="all, delete-orphan")

    __table_args__ = (
        Index(
            "ix_gstins_business_profile_id_default",
            "business_profile_id",
            "is_default",
            unique=True,
            postgresql_where=true(),
        ),
    )
