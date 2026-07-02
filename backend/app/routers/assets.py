import json
import os
import traceback
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy import asc, desc
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset
from ..schemas import AssetCreate, AssetResponse, AssetUpdate
from ..utils.qrcode_generator import generate_qrcode
from ..utils.settings_helper import get_setting, resolve_upload_dir

router = APIRouter(prefix="/assets", tags=["assets"])

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
if not os.path.isabs(UPLOAD_DIR):
  # Resolve relative to backend/
  UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), UPLOAD_DIR)
MAX_IMAGES = 3
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def _save_upload(file: UploadFile) -> str:
  """Save a single uploaded image, return the saved filename."""
  ext = os.path.splitext(file.filename or "photo.jpg")[1].lower()
  if ext not in ALLOWED_EXTENSIONS:
      raise HTTPException(400, f"Unsupported file type: {ext}")
  filename = f"{uuid.uuid4().hex}{ext}"
  os.makedirs(UPLOAD_DIR, exist_ok=True)
  path = os.path.join(UPLOAD_DIR, filename)
  with open(path, "wb") as f:
      f.write(file.file.read())
  return filename


@router.get("")
def list_assets(
  q: Optional[str] = Query(None, description="Search keyword across cardno, name, category"),
  status: Optional[str] = Query(None, regex=r"^(in_stock|in_use|under_repair|retired)$"),
  category: Optional[str] = None,
  sort_by: str = Query("created_at", regex=r"^(cardno|name|category|status|created_at|purchase_date)$"),
  sort_order: str = Query("desc", regex=r"^(asc|desc)$"),
  page: int = Query(1, ge=1),
  page_size: int = Query(20, ge=1, le=100),
  db: Session = Depends(get_db),
) -> dict:
  """Paginated asset list with search and filters. Excludes soft-deleted."""
  query = db.query(Asset).filter(Asset.is_deleted == 0)
  if q:
      like = f"%{q}%"
      query = query.filter(
          Asset.cardno.like(like) | Asset.name.like(like) | Asset.category.like(like)
      )
  if status:
      query = query.filter(Asset.status == status)
  if category:
      query = query.filter(Asset.category == category)
  total = query.count()
  order_fn = asc if sort_order == "asc" else desc
  query = query.order_by(order_fn(getattr(Asset, sort_by)))
  items = query.offset((page - 1) * page_size).limit(page_size).all()
  return {
      "total": total,
      "page": page,
      "page_size": page_size,
      "items": [a.to_dict() for a in items],
  }


@router.get("/categories")
def list_categories(db: Session = Depends(get_db)) -> list[str]:
  """Return distinct category values from non-deleted assets."""
  results = db.query(Asset.category).filter(Asset.is_deleted == 0).distinct().all()
  return sorted([r[0] for r in results])


@router.get("/{cardno}", response_model=AssetResponse)
def get_asset(cardno: str, db: Session = Depends(get_db)):
  asset = db.query(Asset).filter(Asset.cardno == cardno, Asset.is_deleted == 0).first()
  if not asset:
      raise HTTPException(404, f"Asset '{cardno}' not found")
  return asset


@router.get("/{cardno}/qrcode")
def get_asset_qrcode(cardno: str, db: Session = Depends(get_db)):
  """Return a QR code PNG for the given asset cardno."""
  asset = db.query(Asset).filter(Asset.cardno == cardno, Asset.is_deleted == 0).first()
  if not asset:
      raise HTTPException(404, f"Asset '{cardno}' not found")
  from fastapi.responses import Response
  buf = generate_qrcode(f"/fa/{cardno}")
  return Response(content=buf.read(), media_type="image/png")


@router.post("", response_model=AssetResponse, status_code=201)
def create_asset(data: AssetCreate, db: Session = Depends(get_db)):
  existing = db.query(Asset).filter(Asset.cardno == data.cardno).first()
  if existing:
      raise HTTPException(409, f"Asset with cardno '{data.cardno}' already exists")
  asset = Asset(**data.model_dump())
  db.add(asset)
  db.commit()
  db.refresh(asset)
  return asset


@router.put("/{cardno}", response_model=AssetResponse)
def update_asset(cardno: str, data: AssetUpdate, db: Session = Depends(get_db)):
  asset = db.query(Asset).filter(Asset.cardno == cardno, Asset.is_deleted == 0).first()
  if not asset:
      raise HTTPException(404, f"Asset '{cardno}' not found")
  for field, value in data.model_dump(exclude_unset=True).items():
      setattr(asset, field, value)
  db.commit()
  db.refresh(asset)
  return asset


@router.delete("/{cardno}", status_code=204)
def delete_asset(cardno: str, db: Session = Depends(get_db)):
  """Soft-delete an asset by cardno."""
  asset = db.query(Asset).filter(Asset.cardno == cardno, Asset.is_deleted == 0).first()
  if not asset:
      raise HTTPException(404, f"Asset '{cardno}' not found")
  asset.is_deleted = 1
  db.commit()


@router.post("/{cardno}/images", response_model=AssetResponse)
def upload_asset_images(cardno: str, files: list[UploadFile] = File(...), db: Session = Depends(get_db)):
  """Upload 1–3 images for an asset. Replaces existing images."""
  try:
      asset = db.query(Asset).filter(Asset.cardno == cardno, Asset.is_deleted == 0).first()
      if not asset:
          raise HTTPException(404, f"Asset '{cardno}' not found")
      if not files or len(files) > MAX_IMAGES:
          raise HTTPException(400, f"Upload 1–{MAX_IMAGES} images")
      saved = [_save_upload(f) for f in files]
      asset.image_paths = json.dumps(saved)
      db.commit()
      db.refresh(asset)
      return asset
  except HTTPException:
      raise
  except Exception as e:
      raise HTTPException(500, detail=f"{e}")
