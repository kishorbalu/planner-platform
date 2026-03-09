from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import date
from typing import List, Optional
from uuid import UUID
import random

from models.journal import JournalEntry, JournalPrompt
from schemas.journal import JournalEntryCreate


def get_entries(db: Session, user_id: UUID) -> List[JournalEntry]:
    return db.query(JournalEntry).filter(JournalEntry.user_id == user_id).order_by(JournalEntry.date.desc()).all()


def get_entry(db: Session, entry_id: UUID, user_id: UUID) -> Optional[JournalEntry]:
    return db.query(JournalEntry).filter(
        and_(JournalEntry.id == entry_id, JournalEntry.user_id == user_id)
    ).first()


def create_entry(db: Session, user_id: UUID, data: JournalEntryCreate) -> JournalEntry:
    entry = JournalEntry(
        user_id=user_id,
        date=data.date or date.today(),
        mood=data.mood,
        content=data.content,
        prompt_id=data.prompt_id,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def get_prompts(db: Session, category: Optional[str] = None) -> List[JournalPrompt]:
    q = db.query(JournalPrompt)
    if category:
        q = q.filter(JournalPrompt.category == category)
    return q.all()


def get_daily_prompt(db: Session) -> Optional[JournalPrompt]:
    prompts = db.query(JournalPrompt).all()
    if not prompts:
        return None
    return random.choice(prompts)
