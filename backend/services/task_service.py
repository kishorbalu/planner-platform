from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import datetime, timezone
from typing import List, Optional
from uuid import UUID

from models.task import Task, RecurrenceRule, Reminder, TimerSession
from schemas.task import TaskCreate, TaskUpdate


def get_tasks(db: Session, user_id: UUID, status: Optional[str] = None) -> List[Task]:
    q = db.query(Task).filter(Task.user_id == user_id)
    if status:
        q = q.filter(Task.status == status)
    return q.order_by(Task.created_at.desc()).all()


def get_task(db: Session, task_id: UUID, user_id: UUID) -> Optional[Task]:
    return db.query(Task).filter(and_(Task.id == task_id, Task.user_id == user_id)).first()


def create_task(db: Session, user_id: UUID, data: TaskCreate) -> Task:
    task = Task(
        user_id=user_id,
        title=data.title,
        description=data.description,
        due_date=data.due_date,
        priority=data.priority,
    )
    db.add(task)
    db.flush()

    if data.recurrence:
        rule = RecurrenceRule(
            task_id=task.id,
            recurrence_type=data.recurrence.recurrence_type,
            interval=data.recurrence.interval,
            days_of_week=data.recurrence.days_of_week,
            end_date=data.recurrence.end_date,
        )
        db.add(rule)

    if data.reminders:
        for r in data.reminders:
            reminder = Reminder(task_id=task.id, reminder_time=r.reminder_time, type=r.type)
            db.add(reminder)

    db.commit()
    db.refresh(task)
    return task


def update_task(db: Session, task: Task, data: TaskUpdate) -> Task:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    task.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()


def start_timer(db: Session, task_id: UUID, user_id: UUID) -> Optional[TimerSession]:
    task = get_task(db, task_id, user_id)
    if not task:
        return None
    # Stop any open sessions first
    open_session = (
        db.query(TimerSession)
        .filter(and_(TimerSession.task_id == task_id, TimerSession.end_time.is_(None)))
        .first()
    )
    if open_session:
        return open_session

    session = TimerSession(task_id=task_id, start_time=datetime.now(timezone.utc))
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def stop_timer(db: Session, task_id: UUID, user_id: UUID) -> Optional[TimerSession]:
    task = get_task(db, task_id, user_id)
    if not task:
        return None
    session = (
        db.query(TimerSession)
        .filter(and_(TimerSession.task_id == task_id, TimerSession.end_time.is_(None)))
        .first()
    )
    if not session:
        return None
    now = datetime.now(timezone.utc)
    session.end_time = now
    session.duration_seconds = int((now - session.start_time).total_seconds())
    db.commit()
    db.refresh(session)
    return session
