from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID

from db.database import get_db
from models.user import User
from auth.dependencies import get_current_user
from schemas.task import TaskCreate, TaskUpdate, TaskResponse, TimerStartRequest, TimerStopRequest, TimerSessionResponse
from services import task_service

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=List[TaskResponse])
def list_tasks(
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return task_service.get_tasks(db, current_user.id, status)


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return task_service.create_task(db, current_user.id, data)


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = task_service.get_task(db, task_id, current_user.id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: UUID,
    data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = task_service.get_task(db, task_id, current_user.id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task_service.update_task(db, task, data)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = task_service.get_task(db, task_id, current_user.id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task_service.delete_task(db, task)


@router.post("/timer/start", response_model=TimerSessionResponse)
def start_timer(
    data: TimerStartRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = task_service.start_timer(db, data.task_id, current_user.id)
    if not session:
        raise HTTPException(status_code=404, detail="Task not found")
    return session


@router.post("/timer/stop", response_model=TimerSessionResponse)
def stop_timer(
    data: TimerStopRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = task_service.stop_timer(db, data.task_id, current_user.id)
    if not session:
        raise HTTPException(status_code=404, detail="No active timer found")
    return session
