import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.config import settings

logger = logging.getLogger("gluco.database")

# Configure database engine
connect_args = {}
database_url = settings.DATABASE_URL

if database_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
    engine = create_engine(database_url, connect_args=connect_args)
else:
    # PostgreSQL configuration with connection pooling
    try:
        engine = create_engine(
            database_url,
            pool_pre_ping=True,
            pool_size=10,
            max_overflow=20
        )
    except Exception as e:
        logger.warning(f"Failed to connect to PostgreSQL ({e}). Falling back to SQLite.")
        database_url = "sqlite:///./gluco.db"
        engine = create_engine(database_url, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    from app.models import (
        User, Profile, Device, GlucoseReading, GlucosePrediction,
        Meal, Activity, Note, Alert, Insight, CoachMessage,
        EducationContent, NotificationPreference, UserSetting, RefreshToken
    )
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables initialized.")
