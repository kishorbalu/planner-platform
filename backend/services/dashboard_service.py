from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from datetime import datetime, date, timedelta, timezone
from uuid import UUID

from models.task import Task, TaskStatus, TimerSession
from models.habit import Habit
from services.habit_service import calculate_streak
from services.journal_service import get_daily_prompt


def get_dashboard_data(db: Session, user_id: UUID) -> dict:
    today = date.today()
    today_start = datetime.combine(today, datetime.min.time()).replace(tzinfo=timezone.utc)
    today_end = datetime.combine(today, datetime.max.time()).replace(tzinfo=timezone.utc)
    week_start = today_start - timedelta(days=today.weekday())

    # Today's tasks
    todays_tasks = db.query(Task).filter(
        and_(
            Task.user_id == user_id,
            func.date(Task.due_date) == today,
        )
    ).all()

    # Overdue tasks
    overdue_tasks = db.query(Task).filter(
        and_(
            Task.user_id == user_id,
            Task.due_date < today_start,
            Task.status == TaskStatus.pending,
        )
    ).all()

    # Habit streaks
    habits = db.query(Habit).filter(Habit.user_id == user_id).all()
    habit_streaks = [
        {"id": str(h.id), "name": h.name, "streak": calculate_streak(h)}
        for h in habits
    ]

    # Daily prompt
    daily_prompt = get_daily_prompt(db)

    # Time tracked today
    sessions_today = db.query(TimerSession).join(Task).filter(
        and_(
            Task.user_id == user_id,
            TimerSession.start_time >= today_start,
            TimerSession.start_time <= today_end,
        )
    ).all()
    time_tracked = sum(s.duration_seconds or 0 for s in sessions_today)

    # Weekly tasks
    weekly_tasks = db.query(Task).filter(
        and_(
            Task.user_id == user_id,
            Task.created_at >= week_start,
        )
    ).all()
    weekly_completed = sum(1 for t in weekly_tasks if t.status == TaskStatus.completed)

    return {
        "todays_tasks": todays_tasks,
        "overdue_tasks": overdue_tasks,
        "habit_streaks": habit_streaks,
        "daily_prompt": daily_prompt,
        "time_tracked_today_seconds": time_tracked,
        "weekly_tasks_completed": weekly_completed,
        "weekly_tasks_total": len(weekly_tasks),
    }
