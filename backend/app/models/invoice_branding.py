import uuid
from typing import Optional

from sqlalchemy import ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import AuditMixin, TimestampMixin


class InvoiceBranding(Base, TimestampMixin, AuditMixin):
    __tablename__ = "invoice_branding"

    id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    invoice_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("invoices.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    logo_path: Mapped[Optional[str]] = mapped_column(String(1024), nullable=True)
    strip_color: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    text_color: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    background_color: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    invoice = relationship("Invoice", back_populates="branding")
