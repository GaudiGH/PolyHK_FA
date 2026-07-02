import json
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Optional

from sqlalchemy import JSON, Date, DateTime, DECIMAL, Enum, String, Text, Integer
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class Asset(Base):
    """Fixed asset model — maps to the `assets` table."""

    __tablename__ = "assets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    cardno: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[str] = mapped_column(
        Enum("in_stock", "in_use", "under_repair", "retired", name="asset_status"),
        nullable=False,
        default="in_stock",
    )
    location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    purchase_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    purchase_price: Mapped[Optional[Decimal]] = mapped_column(DECIMAL(12, 2), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_paths: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)
    is_deleted: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc)
    )

    @property
    def images(self) -> list[str]:
        return json.loads(self.image_paths) if self.image_paths else []

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "cardno": self.cardno,
            "name": self.name,
            "category": self.category,
            "status": self.status,
            "location": self.location,
            "purchase_date": str(self.purchase_date) if self.purchase_date else None,
            "purchase_price": float(self.purchase_price) if self.purchase_price else None,
            "description": self.description,
            "images": self.images,
            "created_at": str(self.created_at),
            "updated_at": str(self.updated_at),
        }


class Setting(Base):
    """System settings stored as key-value pairs in the database."""

    __tablename__ = "settings"

    setting_key: Mapped[str] = mapped_column(String(255), primary_key=True)
    setting_value: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc)
    )
