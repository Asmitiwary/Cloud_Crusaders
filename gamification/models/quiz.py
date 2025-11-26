from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class QuizOption(BaseModel):
    text: str
    is_correct: bool

class QuizQuestion(BaseModel):
    question: str
    options: List[QuizOption]
    explanation: Optional[str] = None

class Quiz(BaseModel):
    title: str
    description: str
    category: str  # 'nutrition', 'sustainability', 'vegetarian', 'general'
    difficulty: str = 'medium'  # 'easy', 'medium', 'hard'
    questions: List[QuizQuestion]
    xp_reward: int = 50
    is_vegetarian_friendly: bool = False
    created_at: Optional[datetime] = None

class QuizAttemptAnswer(BaseModel):
    question_index: int
    selected_option_index: int

class QuizAttempt(BaseModel):
    user_id: Optional[str] = None
    quiz_id: Optional[str] = None
    answers: List[QuizAttemptAnswer]
    score: Optional[int] = None
    total_questions: Optional[int] = None
    xp_earned: Optional[int] = None
    completed_at: Optional[datetime] = None
