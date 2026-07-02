from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, Field


class AssetCreate(BaseModel):
    cardno: str = Field(..., min_length=1, max_length=100, description="Unique asset card number")
    name: str = Field(..., min_length=1, max_length=255)
    category: str = Field(..., min_length=1, max_length=100)
    status: str = Field(default="in_stock", pattern=r"^(in_stock|in_use|under_repair|retired)$")
    location: Optional[str] = None
    purchase_date: Optional[date] = None
    purchase_price: Optional[Decimal] = None
    description: Optional[str] = None


class AssetUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    category: Optional[str] = Field(None, min_length=1, max_length=100)
    status: Optional[str] = Field(None, pattern=r"^(in_stock|in_use|under_repair|retired)$")
    location: Optional[str] = None
    purchase_date: Optional[date] = None
    purchase_price: Optional[Decimal] = None
    description: Optional[str] = None


class AssetResponse(BaseModel):
    id: int
    cardno: str
    name: str
    category: str
    status: str
    location: Optional[str] = None
    purchase_date: Optional[date] = None
    purchase_price: Optional[float] = None
    description: Optional[str] = None
    images: list[str] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class SettingResponse(BaseModel):
    setting_key: str
    setting_value: str
    description: Optional[str] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class SettingUpdate(BaseModel):
    setting_value: str = Field(..., min_length=0)
