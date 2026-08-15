"""Migration script
Revision ID: 5e1af878f85a
Revises: 0001_create_initial_invoice_schema
Create Date: 2026-08-13 18:30:29.382874
"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '5e1af878f85a'
down_revision = '0001_initial_invoice_schema'
branch_labels = None
depends_on = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
