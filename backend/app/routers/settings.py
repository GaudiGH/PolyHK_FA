from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Setting
from ..schemas import SettingResponse, SettingUpdate

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("", response_model=list[SettingResponse])
def list_settings(db: Session = Depends(get_db)):
  """Return all system settings."""
  return db.query(Setting).order_by(Setting.setting_key).all()


@router.get("/{key}", response_model=SettingResponse)
def get_setting(key: str, db: Session = Depends(get_db)):
  setting = db.query(Setting).filter(Setting.setting_key == key).first()
  if not setting:
      raise HTTPException(404, f"Setting '{key}' not found")
  return setting


@router.put("/{key}", response_model=SettingResponse)
def upsert_setting(key: str, data: SettingUpdate, db: Session = Depends(get_db)):
  """Create or update a setting."""
  setting = db.query(Setting).filter(Setting.setting_key == key).first()
  if setting:
      setting.setting_value = data.setting_value
  else:
      setting = Setting(setting_key=key, setting_value=data.setting_value)
      db.add(setting)
  db.commit()
  db.refresh(setting)
  return setting


@router.delete("/{key}", status_code=204)
def delete_setting(key: str, db: Session = Depends(get_db)):
  setting = db.query(Setting).filter(Setting.setting_key == key).first()
  if not setting:
      raise HTTPException(404, f"Setting '{key}' not found")
  db.delete(setting)
  db.commit()
