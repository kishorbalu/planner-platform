from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import date, timedelta
from typing import List, Optional
from uuid import UUID

from models.habit import Habit, HabitEntry
from schemas.habit import HabitCreate, HabitCheckRequest


def get_habits(db: Session, user_id: UUID) -> List[Habit]:
    return db.query(Habit).filter(Habit.user_id == user_id).all()


def get_habit(db: Session, habit_id: UUID, user_id: UUID) -> Optional[Habit]:
    return db.query(Habit).filter(and_(Habit.id == habit_id, Habit.user_id == user_id)).first()


def create_habit(db: Session, user_id: UUID, data: HabitCreate) -> Habit:
    habit = Habit(user_id=user_id, name=data.name, frequency=data.frequency)
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return habit


def check_habit(db: Session, habit: Habit, data: HabitCheckRequest) -> HabitEntry:
    entry_date = data.date or date.today()
    existing = db.query(HabitEntry).filter(
        and_(HabitEntry.habit_id == habit.id, HabitEntry.date == entry_date)
    ).first()
    if existing:
        existing.completed = data.completed
        db.commit()
        db.refresh(existing)
        return existing
    entry = HabitEntry(habit_id=habit.id, date=entry_date, completed=data.completed)
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def calculate_streak(habit: Habit) -> int:
    completed_dates = sorted(
        {e.date for e in habit.entries if e.completed}, reverse=True
    )
    if not completed_dates:
        return 0
    streak = 0
    today = date.today()
    current = today
    for d in completed_dates:
        if d == current:
            streak += 1
            current -= timedelta(days=1)
        elif d == today - timedelta(days=1) and streak == 0:
            streak += 1
            current = d - timedelta(days=1)
        else:
            break
    return streak
