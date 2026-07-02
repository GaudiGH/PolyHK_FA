"""Initial migration — create assets and settings tables.

Revision ID: 001
Revises:
Create Date: 2026-07-02
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, None] = None


def upgrade() -> None:
    # --- assets table ---
    op.create_table(
        "assets",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("cardno", sa.String(100), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("category", sa.String(100), nullable=False),
        sa.Column(
            "status",
            sa.Enum("in_stock", "in_use", "under_repair", "retired",
                    name="asset_status"),
            nullable=False,
            server_default="in_stock",
        ),
        sa.Column("location", sa.String(255), nullable=True),
        sa.Column("purchase_date", sa.Date(), nullable=True),
        sa.Column("purchase_price", sa.DECIMAL(12, 2), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("image_paths", sa.JSON(), nullable=True),
        sa.Column("is_deleted", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("cardno"),
    )
    op.create_index(op.f("ix_assets_cardno"), "assets", ["cardno"], unique=True)

    # --- settings table ---
    op.create_table(
        "settings",
        sa.Column("setting_key", sa.String(255), nullable=False),
        sa.Column("setting_value", sa.Text(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("setting_key"),
    )


def downgrade() -> None:
    op.drop_table("settings")
    op.drop_table("assets")
