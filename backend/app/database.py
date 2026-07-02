import os

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DB_TYPE = os.getenv("DB_TYPE", "sqlite")

if DB_TYPE == "mysql":
   DB_HOST = os.getenv("DB_HOST", "localhost")
   DB_PORT = os.getenv("DB_PORT", "3306")
   DB_USER = os.getenv("DB_USER", "fa_user")
   DB_PASSWORD = os.getenv("DB_PASSWORD", "fa_pass")
   DB_NAME = os.getenv("DB_NAME", "fa_management")
   DATABASE_URL = (
       f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
       "?charset=utf8mb4"
   )
else:
   # SQLite fallback for local dev — no MySQL required
   DATABASE_URL = "sqlite:///./fa_management.db"

engine = create_engine(
   DATABASE_URL,
   pool_pre_ping=True,
   connect_args={"check_same_thread": False} if DB_TYPE != "mysql" else {},
)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


class Base(DeclarativeBase):
   pass


# Dependency: yields a DB session per request
def get_db():
   db = SessionLocal()
   try:
       yield db
   finally:
       db.close()
