from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import User, Profile
from app.schemas import ProfileOut, ProfileUpdate
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/users", tags=["Users & Profile"])

@router.get("/me", response_model=ProfileOut)
def get_user_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    if not profile:
        profile = Profile(user_id=current_user.id, name=current_user.full_name or "Alex")
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.patch("/me", response_model=ProfileOut)
def update_user_profile(
    update_data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = current_user.profile
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)

    update_dict = update_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        if value is not None:
            setattr(profile, key, value)

    db.commit()
    db.refresh(profile)
    return profile
