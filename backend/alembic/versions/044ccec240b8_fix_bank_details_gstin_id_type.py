"""Migration script
Revision ID: 044ccec240b8
Revises: 0e8561ed757f
Create Date: 2026-08-15 12:26:01.364106
"""

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '044ccec240b8'
down_revision = '0e8561ed757f'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TABLE bank_details ALTER COLUMN gstin_id TYPE UUID USING NULLIF(gstin_id, '')::uuid")


def downgrade() -> None:
    op.execute("ALTER TABLE bank_details ALTER COLUMN gstin_id TYPE VARCHAR USING gstin_id::varchar")
