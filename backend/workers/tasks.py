"""Celery tasks for reminders and recurring task generation."""
import logging
from datetime import datetime, timedelta, timezone, date
from uuid import uuid4

from workers.celery_app import celery_app

logger = logging.getLogger(__name__)


@celery_app.task(name="workers.tasks.send_due_reminders")
def send_due_reminders():
    """Find reminders due in the next minute and dispatch notifications."""
    from db.database import SessionLocal
    from models.task import Reminder

    db = SessionLocal()
    try:
        now = datetime.now(timezone.utc)
        window_end = now + timedelta(minutes=1)
        reminders = (
            db.query(Reminder)
            .filter(Reminder.reminder_time >= now, Reminder.reminder_time <= window_end)
            .all()
        )
        for reminder in reminders:
            logger.info(
                "Dispatching reminder id=%s task_id=%s type=%s",
                reminder.id,
                reminder.task_id,
                reminder.type,
            )
            # In production: send push notification or email here
        return {"dispatched": len(reminders)}
    finally:
        db.close()


@celery_app.task(name="workers.tasks.generate_recurring_tasks")
def generate_recurring_tasks():
    """Create next occurrences for recurring tasks that are due today."""
    from db.database import SessionLocal
    from models.task import Task, RecurrenceRule, TaskStatus

    db = SessionLocal()
    try:
        today = date.today()
        rules = db.query(RecurrenceRule).all()
        created = 0
        for rule in rules:
            task = rule.task
            if not task or task.status != TaskStatus.pending:
                continue
            if rule.end_date and rule.end_date.date() < today:
                continue

            next_due = _next_occurrence(task.due_date, rule)
            if next_due and next_due.date() == today:
                new_task = Task(
                    user_id=task.user_id,
                    title=task.title,
                    description=task.description,
                    due_date=next_due,
                    priority=task.priority,
                )
                db.add(new_task)
                created += 1

        db.commit()
        return {"created": created}
    finally:
        db.close()


def _next_occurrence(due_date: datetime, rule) -> datetime | None:
    if not due_date:
        return None
    rt = rule.recurrence_type.value
    interval = rule.interval or 1
    if rt == "daily":
        return due_date + timedelta(days=interval)
    if rt == "weekly":
        return due_date + timedelta(weeks=interval)
    if rt == "monthly":
        month = due_date.month - 1 + interval
        year = due_date.year + month // 12
        month = month % 12 + 1
        day = min(due_date.day, [31, 29 if year % 4 == 0 else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1])
        return due_date.replace(year=year, month=month, day=day)
    if rt == "yearly":
        return due_date.replace(year=due_date.year + interval)
    return None
