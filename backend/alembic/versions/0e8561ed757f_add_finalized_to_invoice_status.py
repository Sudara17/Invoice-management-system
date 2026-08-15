"""Migration script
Revision ID: 0e8561ed757f
Revises: 593af811e28f
Create Date: 2026-08-15 11:25:23.900311
"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '0e8561ed757f'
down_revision = '593af811e28f'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Disable transaction block for this specific DDL which might require it in older Postgres
    op.execute("ALTER TYPE invoice_status ADD VALUE IF NOT EXISTS 'finalized'")


def downgrade() -> None:
    pass
