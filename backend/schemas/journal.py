from pydantic import BaseModel
from typing import Optional
from datetime import date
from uuid import UUID
from models.journal import MoodType, PromptCategory


class JournalEntryCreate(BaseModel):
    date: Optional[date] = None
    mood: Optional[MoodType] = None
    content: str
    prompt_id: Optional[UUID] = None


class JournalEntryResponse(BaseModel):
    id: UUID
    user_id: UUID
    date: date
    mood: Optional[MoodType]
    content: str
    prompt_id: Optional[UUID]

    class Config:
        from_attributes = True


class JournalPromptResponse(BaseModel):
    id: UUID
    prompt_text: str
    category: PromptCategory

    class Config:
        from_attributes = True
