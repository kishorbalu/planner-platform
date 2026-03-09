from pydantic import BaseModel
from typing import Optional
from datetime import date
from uuid import UUID
from models.goal import GoalStatus


class GoalCreate(BaseModel):
    title: str
    description: Optional[str] = None
    target_date: Optional[date] = None


class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    target_date: Optional[date] = None
    status: Optional[GoalStatus] = None


class GoalResponse(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    description: Optional[str]
    target_date: Optional[date]
    status: GoalStatus

    class Config:
        from_attributes = True
