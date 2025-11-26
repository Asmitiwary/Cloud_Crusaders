from fastapi import APIRouter, Depends
from typing import List

from middleware.auth import verify_token
from config.database import get_database
from services.badge_service import get_user_badges, BADGES
from models.xp import XPSummary, Badge

router = APIRouter(prefix='/xp', tags=['XP & Badges'])

@router.get('/user', response_model=dict)
async def get_user_xp(
    user_id: str = Depends(verify_token)
):
    """Get user's XP summary"""
    db = get_database()
    
    # Get user XP
    user_xp = await db.user_xp.find_one({'user_id': user_id})
    
    if not user_xp:
        # Initialize if not exists
        user_xp = {
            'user_id': user_id,
            'total_xp': 0,
            'level': 1,
            'badges': [],
            'streak_days': 0,
            'quizzes_completed': 0,
            'eco_actions_completed': 0
        }
        await db.user_xp.insert_one(user_xp)
    
    # Get recent XP activities
    recent_activities = await db.xp_ledger.find(
        {'user_id': user_id}
    ).sort('created_at', -1).limit(10).to_list(10)
    
    for activity in recent_activities:
        activity['_id'] = str(activity['_id'])
    
    # Get user badges
    user_badges = await get_user_badges(db, user_id)
    
    return {
        'success': True,
        'total_xp': user_xp.get('total_xp', 0),
        'level': user_xp.get('level', 1),
        'badges': [badge.dict() for badge in user_badges],
        'streak_days': user_xp.get('streak_days', 0),
        'quizzes_completed': user_xp.get('quizzes_completed', 0),
        'eco_actions_completed': user_xp.get('eco_actions_completed', 0),
        'recent_activities': recent_activities
    }

@router.get('/badges/all', response_model=List[Badge])
async def get_all_badges():
    """Get all available badges"""
    return BADGES

@router.get('/leaderboard', response_model=List[dict])
async def get_leaderboard(
    limit: int = 10,
    user_id: str = Depends(verify_token)
):
    """Get XP leaderboard"""
    db = get_database()
    
    top_users = await db.user_xp.find().sort('total_xp', -1).limit(limit).to_list(limit)
    
    leaderboard = []
    for idx, user in enumerate(top_users, 1):
        leaderboard.append({
            'rank': idx,
            'user_id': user['user_id'],
            'total_xp': user['total_xp'],
            'level': user['level'],
            'badges_count': len(user.get('badges', []))
        })
    
    return leaderboard
