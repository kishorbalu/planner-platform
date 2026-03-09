from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from models.task import Priority, TaskStatus, RecurrenceType, ReminderType


class RecurrenceRuleCreate(BaseModel):
    recurrence_type: RecurrenceType
    interval: int = 1
    days_of_week: Optional[List[int]] = None
    end_date: Optional[datetime] = None


class RecurrenceRuleResponse(RecurrenceRuleCreate):
    id: UUID

    class Config:
        from_attributes = True


class ReminderCreate(BaseModel):
    reminder_time: datetime
    type: ReminderType = ReminderType.notification


class ReminderResponse(ReminderCreate):
    id: UUID

    class Config:
        from_attributes = True


class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: Priority = Priority.medium
    recurrence: Optional[RecurrenceRuleCreate] = None
    reminders: Optional[List[ReminderCreate]] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: Optional[Priority] = None
    status: Optional[TaskStatus] = None


class TaskResponse(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    description: Optional[str]
    due_date: Optional[datetime]
    priority: Priority
    status: TaskStatus
    created_at: datetime
    updated_at: datetime
    recurrence_rule: Optional[RecurrenceRuleResponse] = None
    reminders: List[ReminderResponse] = []

    class Config:
        from_attributes = True


class TimerStartRequest(BaseModel):
    task_id: UUID


class TimerStopRequest(BaseModel):
    task_id: UUID


class TimerSessionResponse(BaseModel):
    id: UUID
    task_id: UUID
    start_time: datetime
    end_time: Optional[datetime]
    duration_seconds: Optional[int]

    class Config:
        from_attributes = True
