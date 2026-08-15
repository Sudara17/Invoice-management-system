import enum


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    ACCOUNTANT = "accountant"
    STAFF = "staff"


class GSTINRegistrationType(str, enum.Enum):
    REGULAR = "regular"
    COMPOSITION = "composition"
    SEZ = "sez"
    UNREGISTERED = "unregistered"
    OTHER = "other"


class InvoiceStatus(str, enum.Enum):
    DRAFT = "draft"
    FINALIZED = "finalized"
    PAID = "paid"
    CANCELLED = "cancelled"
    SENT = "sent"
    OVERDUE = "overdue"
    PARTIALLY_PAID = "partially_paid"
