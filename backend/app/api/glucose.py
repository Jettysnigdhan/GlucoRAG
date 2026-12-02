import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import User, GlucoseReading, Device
from app.schemas import (
    GlucoseReadingCreate, GlucoseReadingOut,
    GlucoseCurrentOut, GlucoseStatsOut
)
from app.services.auth_service import get_current_user
from app.services.glucose_service import GlucoseService

router = APIRouter(prefix="/api/glucose", tags=["Glucose Data"])

@router.get("/current", response_model=GlucoseCurrentOut)
def get_current_glucose(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    reading = GlucoseService.get_current_reading(current_user.id, db)
    now = datetime.datetime.now(datetime.timezone.utc)
    
    # Check if user has an active connected CGM device
    connected_dev = db.query(Device).filter(
        Device.user_id == current_user.id,
        Device.is_connected == True
    ).first()
    
    if not reading:
        return GlucoseCurrentOut(
            value=128.0,
            unit="mg/dL",
            trend="stable",
            timestamp=now,
            status="in_range",
            delta_last_reading=0.0,
            device_connected=bool(connected_dev),
            last_reading_minutes_ago=0
        )

    # Calculate delta from second to last reading
    history = GlucoseService.get_history(current_user.id, db, hours=2)
    delta = 0.0
    if len(history) >= 2:
        delta = round(history[-1].value - history[-2].value, 1)

    r_time = reading.timestamp
    if r_time.tzinfo is None:
        r_time = r_time.replace(tzinfo=datetime.timezone.utc)
    mins_ago = max(0, int((now - r_time).total_seconds() / 60))

    return GlucoseCurrentOut(
        value=reading.value,
        unit=reading.unit,
        trend=reading.trend,
        timestamp=reading.timestamp,
        status=reading.status,
        delta_last_reading=delta,
        device_connected=bool(connected_dev),
        last_reading_minutes_ago=mins_ago
    )

@router.get("/history", response_model=List[GlucoseReadingOut])
def get_glucose_history(
    hours: int = Query(default=24, ge=1, le=168),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return GlucoseService.get_history(current_user.id, db, hours=hours)

@router.post("/readings", response_model=GlucoseReadingOut, status_code=status.HTTP_201_CREATED)
def create_glucose_reading(
    reading_in: GlucoseReadingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return GlucoseService.add_reading(current_user.id, reading_in, db)

@router.get("/stats", response_model=GlucoseStatsOut)
def get_glucose_stats(
    hours: int = Query(default=24, ge=1, le=168),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return GlucoseService.get_stats(current_user.id, db, hours=hours)
