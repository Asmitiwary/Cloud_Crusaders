from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class EcoAction(BaseModel):
    user_id: str
    action_type: str  # 'meal_prep', 'local_produce', 'reduce_waste', 'plant_based_meal'
    description: str
    co2_saved_kg: float
    impact_tier: Optional[str] = None  # 'low', 'medium', 'high'
    xp_earned: Optional[int] = None
    created_at: Optional[datetime] = None

class Challenge(BaseModel):
    title: str
    description: str
    challenge_type: str  # 'sustainability', 'nutrition', 'wellness'
    goal: str
    xp_reward: int
    duration_days: int
    is_active: bool = True
    created_at: Optional[datetime] = None
