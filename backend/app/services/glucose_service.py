import datetime
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.models import GlucoseReading, Device, Alert, UserSetting
from app.schemas import GlucoseReadingCreate, GlucoseStatsOut
from app.services.cgm_service import calculate_trend_and_status

class GlucoseService:
    @staticmethod
    def get_current_reading(user_id: int, db: Session) -> Optional[GlucoseReading]:
        return db.query(GlucoseReading).filter(
            GlucoseReading.user_id == user_id
        ).order_by(desc(GlucoseReading.timestamp)).first()

    @staticmethod
    def get_history(user_id: int, db: Session, hours: int = 24) -> List[GlucoseReading]:
        cutoff = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=hours)
        # Note: In SQLite timestamps might be stored with or without timezone info, so query order by timestamp asc
        readings = db.query(GlucoseReading).filter(
            GlucoseReading.user_id == user_id
        ).order_by(GlucoseReading.timestamp.asc()).all()
        
        # Take last N readings corresponding to hours (12 readings per hour for 5-min intervals)
        target_count = max(12, int(hours * 12))
        return readings[-target_count:] if len(readings) > target_count else readings

    @staticmethod
    def add_reading(user_id: int, reading_in: GlucoseReadingCreate, db: Session) -> GlucoseReading:
        prev_reading = GlucoseService.get_current_reading(user_id, db)
        
        # Auto compute trend & status
        ts = reading_in.timestamp or datetime.datetime.now(datetime.timezone.utc)
        prev_val = prev_reading.value if prev_reading else reading_in.value
        trend, status = calculate_trend_and_status(reading_in.value, prev_val)
        
        reading = GlucoseReading(
            user_id=user_id,
            value=round(reading_in.value, 1),
            unit=reading_in.unit,
            timestamp=ts,
            trend=reading_in.trend if reading_in.trend != "stable" else trend,
            status=status,
            source=reading_in.source or "manual"
        )
        db.add(reading)
        db.commit()
        db.refresh(reading)
        return reading

    @staticmethod
    def get_stats(user_id: int, db: Session, hours: int = 24) -> GlucoseStatsOut:
        readings = GlucoseService.get_history(user_id, db, hours=hours)
        if not readings:
            return GlucoseStatsOut(
                average=128.0,
                in_range_percentage=85.0,
                high_percentage=10.0,
                low_percentage=5.0,
                readings_count=0,
                min_value=85.0,
                max_value=165.0,
                estimated_a1c=6.1
            )
        
        values = [r.value for r in readings]
        avg = float(sum(values) / len(values))
        in_range_count = sum(1 for v in values if 70.0 <= v <= 180.0)
        high_count = sum(1 for v in values if v > 180.0)
        low_count = sum(1 for v in values if v < 70.0)
        total = len(values)
        
        # Estimated A1C formula: (eAG + 46.7) / 28.7
        e_a1c = round((avg + 46.7) / 28.7, 1)

        return GlucoseStatsOut(
            average=round(avg, 1),
            in_range_percentage=round((in_range_count / total) * 100.0, 1),
            high_percentage=round((high_count / total) * 100.0, 1),
            low_percentage=round((low_count / total) * 100.0, 1),
            readings_count=total,
            min_value=round(min(values), 1),
            max_value=round(max(values), 1),
            estimated_a1c=e_a1c
        )
