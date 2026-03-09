from fastapi import APIRouter
from api.v1.endpoints import auth, tasks, habits, goals, journal, calendar, dashboard

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(tasks.router)
api_router.include_router(habits.router)
api_router.include_router(goals.router)
api_router.include_router(journal.router)
api_router.include_router(calendar.router)
api_router.include_router(dashboard.router)
