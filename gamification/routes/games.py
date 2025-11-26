from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/games", tags=["games"])

class GameResult(BaseModel):
    game_slug: str
    score: int
    difficulty: str = "medium"
    user_id: str

class RewardResponse(BaseModel):
    xp_earned: int
    badges_unlocked: List[str]

@router.post("/calculate-rewards", response_model=RewardResponse)
async def calculate_rewards(result: GameResult):
    """
    Calculate XP and check for badges based on game performance.
    """
    try:
        # Base XP calculation
        # Easy: Score * 0.5
        # Medium: Score * 1.0
        # Hard: Score * 1.5
        multipliers = {
            "easy": 0.5,
            "medium": 1.0,
            "hard": 1.5
        }
        
        multiplier = multipliers.get(result.difficulty, 1.0)
        xp_earned = int(result.score * multiplier)
        
        # Cap XP per session to prevent abuse
        MAX_XP_PER_SESSION = 500
        xp_earned = min(xp_earned, MAX_XP_PER_SESSION)
        
        # TODO: Check for badges (e.g., "First Win", "High Score")
        badges_unlocked = []
        
        return {
            "xp_earned": xp_earned,
            "badges_unlocked": badges_unlocked
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
