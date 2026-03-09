from pydantic import BaseModel
from typing import Optional, List
from datetime import date
from uuid import UUID
from models.habit import HabitFrequency


class HabitCreate(BaseModel):
    name: str
    frequency: HabitFrequency = HabitFrequency.daily


class HabitEntryResponse(BaseModel):
    id: UUID
    habit_id: UUID
    date: date
    completed: bool

    class Config:
        from_attributes = True


class HabitResponse(BaseModel):
    id: UUID
    user_id: UUID
    name: str
    frequency: HabitFrequency
    entries: List[HabitEntryResponse] = []
    streak: int = 0

    class Config:
        from_attributes = True


class HabitCheckRequest(BaseModel):
    date: Optional[date] = None
    completed: bool = True
