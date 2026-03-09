from pydantic import BaseModel
from typing import List, Optional
from .task import TaskResponse
from .habit import HabitResponse
from .journal import JournalPromptResponse


class DashboardResponse(BaseModel):
    todays_tasks: List[TaskResponse]
    overdue_tasks: List[TaskResponse]
    habit_streaks: List[dict]
    daily_prompt: Optional[JournalPromptResponse]
    time_tracked_today_seconds: int
    weekly_tasks_completed: int
    weekly_tasks_total: int
