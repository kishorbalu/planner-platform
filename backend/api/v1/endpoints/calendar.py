from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from db.database import get_db
from models.user import User
from auth.dependencies import get_current_user
from schemas.calendar import CalendarEventCreate, CalendarEventResponse
from services import calendar_service

router = APIRouter(prefix="/calendar", tags=["calendar"])


@router.get("/events", response_model=List[CalendarEventResponse])
def list_events(
    start: Optional[datetime] = Query(None),
    end: Optional[datetime] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return calendar_service.get_events(db, current_user.id, start, end)


@router.post("/events", response_model=CalendarEventResponse, status_code=201)
def create_event(
    data: CalendarEventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return calendar_service.create_event(db, current_user.id, data)
