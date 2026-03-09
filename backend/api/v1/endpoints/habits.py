from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from db.database import get_db
from models.user import User
from auth.dependencies import get_current_user
from schemas.habit import HabitCreate, HabitResponse, HabitCheckRequest
from services import habit_service

router = APIRouter(prefix="/habits", tags=["habits"])


def _to_response(habit) -> HabitResponse:
    return HabitResponse(
        id=habit.id,
        user_id=habit.user_id,
        name=habit.name,
        frequency=habit.frequency,
        entries=habit.entries,
        streak=habit_service.calculate_streak(habit),
    )


@router.get("", response_model=List[HabitResponse])
def list_habits(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    habits = habit_service.get_habits(db, current_user.id)
    return [_to_response(h) for h in habits]


@router.post("", response_model=HabitResponse, status_code=status.HTTP_201_CREATED)
def create_habit(
    data: HabitCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    habit = habit_service.create_habit(db, current_user.id, data)
    return _to_response(habit)


@router.post("/{habit_id}/check", response_model=HabitResponse)
def check_habit(
    habit_id: UUID,
    data: HabitCheckRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    habit = habit_service.get_habit(db, habit_id, current_user.id)
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    habit_service.check_habit(db, habit, data)
    db.refresh(habit)
    return _to_response(habit)
