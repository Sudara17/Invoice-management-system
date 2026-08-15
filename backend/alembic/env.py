import os
import sys
from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context

sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from app.database.base import Base
from app.core.config import settings

# Import all models here for Alembic to discover
from app.models.business_profile import BusinessProfile
from app.models.customer import Customer
from app.models.gstin import GSTIN
from app.models.invoice import Invoice
from app.models.bank_detail import BankDetail
from app.models.item import Item
from app.models.invoice_item import InvoiceItem
from app.models.invoice_branding import InvoiceBranding
from app.models.invoice_history import InvoiceHistory
from app.models.user import User

config = context.config
fileConfig(config.config_file_name)
escaped_url = settings.DATABASE_URL.replace("%", "%%")
config.set_main_option("sqlalchemy.url", escaped_url)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True)

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata, render_as_batch=True)

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
