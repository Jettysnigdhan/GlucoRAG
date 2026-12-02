import datetime
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.models import Alert, UserSetting

class AlertService:
    @staticmethod
    def get_alerts(user_id: int, db: Session, filter_type: Optional[str] = None) -> List[Alert]:
        query = db.query(Alert).filter(Alert.user_id == user_id)
        
        if filter_type:
            f = filter_type.lower()
            if f == "high":
                query = query.filter(Alert.type.in_(["high", "predicted_high"]))
            elif f == "low":
                query = query.filter(Alert.type.in_(["low", "predicted_low"]))
            elif f in ["predicted", "predicted_high", "predicted_low"]:
                query = query.filter(Alert.type.like("predicted%"))
                
        return query.order_by(desc(Alert.timestamp)).all()

    @staticmethod
    def get_unread_alerts(user_id: int, db: Session) -> List[Alert]:
        return db.query(Alert).filter(
            Alert.user_id == user_id,
            Alert.is_read == False
        ).order_by(desc(Alert.timestamp)).all()

    @staticmethod
    def mark_as_read(alert_id: int, user_id: int, db: Session) -> Optional[Alert]:
        alert = db.query(Alert).filter(Alert.id == alert_id, Alert.user_id == user_id).first()
        if alert:
            alert.is_read = True
            db.commit()
            db.refresh(alert)
        return alert

    @staticmethod
    def check_and_create_alerts(user_id: int, current_val: float, predicted_val: Optional[float], db: Session) -> List[Alert]:
        settings = db.query(UserSetting).filter(UserSetting.user_id == user_id).first()
        high_thresh = settings.high_alert_threshold if settings else 180.0
        low_thresh = settings.low_alert_threshold if settings else 70.0
        
        now = datetime.datetime.now(datetime.timezone.utc)
        created_alerts = []

        # Check predicted high
        if predicted_val and predicted_val >= high_thresh:
            # Check if recent alert already exists to prevent alert fatigue
            recent = db.query(Alert).filter(
                Alert.user_id == user_id,
                Alert.type == "predicted_high",
                Alert.timestamp >= now - datetime.timedelta(minutes=30)
            ).first()
            if not recent:
                al = Alert(
                    user_id=user_id,
                    type="predicted_high",
                    title="Predicted High Glucose",
                    message=f"Your glucose may reach {int(predicted_val)} mg/dL in 60 minutes.",
                    value=current_val,
                    predicted_value=predicted_val,
                    horizon_minutes=60,
                    timestamp=now
                )
                db.add(al)
                created_alerts.append(al)

        # Check low glucose
        if current_val < low_thresh:
            recent = db.query(Alert).filter(
                Alert.user_id == user_id,
                Alert.type == "low",
                Alert.timestamp >= now - datetime.timedelta(minutes=30)
            ).first()
            if not recent:
                al = Alert(
                    user_id=user_id,
                    type="low",
                    title="Low Glucose Alert",
                    message=f"Your glucose dropped below {int(low_thresh)} mg/dL.",
                    value=current_val,
                    timestamp=now
                )
                db.add(al)
                created_alerts.append(al)

        if created_alerts:
            db.commit()

        return created_alerts
