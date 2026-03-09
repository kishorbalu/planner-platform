"""Seed the database with initial journal prompts."""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.database import SessionLocal
from models.journal import JournalPrompt, PromptCategory

PROMPTS = [
    # Gratitude
    ("What are three things you are grateful for today?", PromptCategory.gratitude),
    ("Who made a positive impact on your life recently and why?", PromptCategory.gratitude),
    ("What simple pleasure brought you joy today?", PromptCategory.gratitude),
    ("What aspect of your health are you thankful for?", PromptCategory.gratitude),
    ("Describe a moment today when you felt at peace.", PromptCategory.gratitude),
    ("What opportunity are you grateful to have right now?", PromptCategory.gratitude),
    ("What is something in your environment you appreciate?", PromptCategory.gratitude),
    ("Write about a challenge that ultimately made you stronger.", PromptCategory.gratitude),
    # Reflection
    ("What did you learn about yourself this week?", PromptCategory.reflection),
    ("Describe a recent decision you made. Would you change it?", PromptCategory.reflection),
    ("What emotions dominated your day and why?", PromptCategory.reflection),
    ("What is one habit you want to break and why?", PromptCategory.reflection),
    ("How did you handle stress today?", PromptCategory.reflection),
    ("What is something you wish you had done differently?", PromptCategory.reflection),
    ("What does success mean to you right now?", PromptCategory.reflection),
    ("How are your relationships contributing to your well-being?", PromptCategory.reflection),
    # Productivity
    ("What was your biggest accomplishment today?", PromptCategory.productivity),
    ("What task have you been procrastinating and why?", PromptCategory.productivity),
    ("How can you improve your morning routine?", PromptCategory.productivity),
    ("What distractions are costing you the most time?", PromptCategory.productivity),
    ("What one thing, if done consistently, would transform your work?", PromptCategory.productivity),
    ("Rate your energy levels today and identify the cause.", PromptCategory.productivity),
    ("What does your ideal productive day look like?", PromptCategory.productivity),
    ("What systems or tools help you stay organized?", PromptCategory.productivity),
    ("What is the most important task for tomorrow?", PromptCategory.productivity),
    # Goals
    ("What is your most important long-term goal right now?", PromptCategory.goals),
    ("What small step can you take today toward your biggest goal?", PromptCategory.goals),
    ("What obstacles are standing between you and your goals?", PromptCategory.goals),
    ("Visualize achieving your top goal. How does it feel?", PromptCategory.goals),
    ("What skills do you need to develop to reach your goals?", PromptCategory.goals),
    ("How will your life be different in one year if you stay consistent?", PromptCategory.goals),
    ("What is one goal you have been afraid to pursue and why?", PromptCategory.goals),
]


def seed():
    db = SessionLocal()
    try:
        existing = db.query(JournalPrompt).count()
        if existing >= len(PROMPTS):
            print(f"Database already has {existing} prompts. Skipping seed.")
            return

        for text, category in PROMPTS:
            prompt = JournalPrompt(prompt_text=text, category=category)
            db.add(prompt)
        db.commit()
        print(f"Seeded {len(PROMPTS)} journal prompts.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
