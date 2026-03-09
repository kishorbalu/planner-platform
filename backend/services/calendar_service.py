from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import datetime
from typing import List, Optional
from uuid import UUID

from models.calendar_event import CalendarEvent
from schemas.calendar import CalendarEventCreate


def get_events(db: Session, user_id: UUID, start: Optional[datetime] = None, end: Optional[datetime] = None) -> List[CalendarEvent]:
    q = db.query(CalendarEvent).filter(CalendarEvent.user_id == user_id)
    if start:
        q = q.filter(CalendarEvent.start_time >= start)
    if end:
        q = q.filter(CalendarEvent.start_time <= end)
    return q.order_by(CalendarEvent.start_time).all()


def create_event(db: Session, user_id: UUID, data: CalendarEventCreate) -> CalendarEvent:
    event = CalendarEvent(user_id=user_id, **data.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event
