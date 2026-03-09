from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from db.database import get_db
from models.user import User
from auth.dependencies import get_current_user
from schemas.journal import JournalEntryCreate, JournalEntryResponse, JournalPromptResponse
from services import journal_service

router = APIRouter(prefix="/journal", tags=["journal"])


@router.get("", response_model=List[JournalEntryResponse])
def list_entries(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return journal_service.get_entries(db, current_user.id)


@router.post("", response_model=JournalEntryResponse, status_code=201)
def create_entry(
    data: JournalEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return journal_service.create_entry(db, current_user.id, data)


@router.get("/prompts", response_model=List[JournalPromptResponse])
def list_prompts(
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return journal_service.get_prompts(db, category)


@router.get("/prompts/daily", response_model=Optional[JournalPromptResponse])
def daily_prompt(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return journal_service.get_daily_prompt(db)
