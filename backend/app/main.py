import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .database import engine, Base
from .routers import assets, reports, settings
from .utils.settings_helper import seed_default_settings

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

# Seed default settings into the database
seed_default_settings()

app = FastAPI(title="FA Management API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(assets.router)
app.include_router(reports.router)
app.include_router(settings.router)

# Serve uploaded images
upload_dir = os.getenv("UPLOAD_DIR", "uploads")
if not os.path.isabs(upload_dir):
    upload_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), upload_dir)
os.makedirs(upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=upload_dir), name="uploads")


@app.get("/health")
def health_check():
    return {"status": "ok"}
