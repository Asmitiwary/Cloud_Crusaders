from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class XPEntry(BaseModel):
    user_id: str
    amount: int
    source: str  # 'quiz', 'eco_action', 'streak', 'booking'
    source_id: Optional[str] = None
    description: str
    created_at: Optional[datetime] = None

class Badge(BaseModel):
    name: str
    description: str
    icon: str
    xp_required: int
    special_requirement: Optional[str] = None

class UserXP(BaseModel):
    user_id: str
    total_xp: int = 0
    level: int = 1
    badges: List[str] = []
    streak_days: int = 0
    last_activity: Optional[datetime] = None
    quizzes_completed: int = 0
    eco_actions_completed: int = 0

class XPSummary(BaseModel):
    total_xp: int
    level: int
    badges: List[Badge]
    recent_activities: List[XPEntry]
