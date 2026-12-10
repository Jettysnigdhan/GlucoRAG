from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import User
from app.schemas import ForecastResponse, ForecastRequest, SimulateForecastRequest
from app.services.auth_service import get_current_user
from app.services.forecast_service import ForecastService

router = APIRouter(prefix="/api/forecast", tags=["Forecasting"])

@router.get("", response_model=ForecastResponse)
def get_forecast(
    minutes: int = Query(default=60, ge=15, le=240),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return ForecastService.generate_forecast(current_user.id, minutes, db)

@router.post("", response_model=ForecastResponse)
def post_forecast(
    req: ForecastRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    horizon = req.horizon_minutes or 60
    return ForecastService.generate_forecast(current_user.id, horizon, db)

@router.post("/simulate", response_model=ForecastResponse)
def simulate_forecast(req: SimulateForecastRequest):
    return ForecastService.simulate_from_readings(
        readings=req.readings,
        horizon_minutes=req.horizon_minutes,
        age=req.age,
        bmi=req.bmi,
        diabetes_type=req.diabetes_type,
    )
