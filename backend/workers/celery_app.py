from celery import Celery
from celery.schedules import crontab
from config import settings

celery_app = Celery(
    "planner",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["workers.tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

celery_app.conf.beat_schedule = {
    "send-reminders-every-minute": {
        "task": "workers.tasks.send_due_reminders",
        "schedule": crontab(minute="*"),
    },
    "generate-recurring-tasks-daily": {
        "task": "workers.tasks.generate_recurring_tasks",
        "schedule": crontab(hour=0, minute=0),
    },
}
