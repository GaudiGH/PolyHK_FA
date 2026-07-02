import os

from ..database import SessionLocal
from ..models import Setting


def get_setting(key: str, default: str = "") -> str:
    """Read a setting from DB. Falls back to env var (key.upper()), then `default`."""
    env_val = os.getenv(key.upper())
    if env_val is not None:
        return env_val
    try:
        db = SessionLocal()
        setting = db.query(Setting).filter(Setting.setting_key == key).first()
        db.close()
        if setting:
            return setting.setting_value
    except Exception:
        pass
    return default


def resolve_upload_dir(raw: str) -> str:
    """Convert a raw upload dir to an absolute path."""
    if os.path.isabs(raw):
        return raw
    # Resolve relative to the backend package root
    pkg_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.normpath(os.path.join(pkg_root, raw))


def seed_default_settings():
    """Insert default settings if they don't exist."""
    defaults = [
        ("upload_dir", "uploads", "Directory path for uploaded images"),
        ("page_size", "20", "Default number of items per page"),
    ]
    try:
        db = SessionLocal()
        for key, value, desc in defaults:
            existing = db.query(Setting).filter(Setting.setting_key == key).first()
            if not existing:
                db.add(Setting(setting_key=key, setting_value=value, description=desc))
        db.commit()
        db.close()
    except Exception:
        pass
