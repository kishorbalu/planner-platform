import uuid
from sqlalchemy import Column, String, Text, Date, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from db.database import Base
import enum


class MoodType(str, enum.Enum):
    happy = "happy"
    neutral = "neutral"
    sad = "sad"
    stressed = "stressed"


class PromptCategory(str, enum.Enum):
    gratitude = "gratitude"
    reflection = "reflection"
    productivity = "productivity"
    goals = "goals"


class JournalPrompt(Base):
    __tablename__ = "journal_prompts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    prompt_text = Column(Text, nullable=False)
    category = Column(Enum(PromptCategory), nullable=False)

    entries = relationship("JournalEntry", back_populates="prompt")


class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date = Column(Date, nullable=False)
    mood = Column(Enum(MoodType), nullable=True)
    content = Column(Text, nullable=False)
    prompt_id = Column(UUID(as_uuid=True), ForeignKey("journal_prompts.id", ondelete="SET NULL"), nullable=True)

    user = relationship("User", back_populates="journal_entries")
    prompt = relationship("JournalPrompt", back_populates="entries")
