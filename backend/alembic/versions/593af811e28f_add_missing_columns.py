"""add_missing_columns

Revision ID: 593af811e28f
Revises: 87cc4b533ff1
Create Date: 2026-08-15 11:06:56.894427

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '593af811e28f'
down_revision = '87cc4b533ff1'
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table('business_profiles', schema=None) as batch_op:
        batch_op.add_column(sa.Column('cin_number', sa.String(length=128), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table('business_profiles', schema=None) as batch_op:
        batch_op.drop_column('cin_number')
