import os
from datetime import datetime

# XP Configuration
XP_QUIZ_COMPLETION = int(os.getenv('XP_QUIZ_COMPLETION', 50))
XP_QUIZ_BONUS = int(os.getenv('XP_QUIZ_BONUS', 20))
XP_ECO_LOW = int(os.getenv('XP_ECO_LOW', 10))
XP_ECO_MEDIUM = int(os.getenv('XP_ECO_MEDIUM', 25))
XP_ECO_HIGH = int(os.getenv('XP_ECO_HIGH', 50))
XP_DAILY_STREAK = int(os.getenv('XP_DAILY_STREAK', 5))
XP_FIRST_BOOKING = int(os.getenv('XP_FIRST_BOOKING', 100))

async def calculate_quiz_xp(score: int, total_questions: int) -> int:
    """Calculate XP for quiz completion"""
    percentage = (score / total_questions) * 100
    
    if percentage >= 80:
        return XP_QUIZ_COMPLETION + XP_QUIZ_BONUS
    elif percentage >= 60:
        return XP_QUIZ_COMPLETION
    else:
        return int(XP_QUIZ_COMPLETION * 0.5)

async def calculate_eco_xp(co2_saved_kg: float) -> tuple[int, str]:
    """Calculate XP and tier for eco-action based on CO2 saved"""
    if co2_saved_kg > 5:
        return XP_ECO_HIGH, 'high'
    elif co2_saved_kg >= 1:
        return XP_ECO_MEDIUM, 'medium'
    else:
        return XP_ECO_LOW, 'low'

async def add_xp_to_user(db, user_id: str, amount: int, source: str, description: str, source_id: str = None):
    """Add XP to user and create ledger entry"""
    # Create XP entry
    xp_entry = {
        'user_id': user_id,
        'amount': amount,
        'source': source,
        'source_id': source_id,
        'description': description,
        'created_at': datetime.utcnow()
    }
    await db.xp_ledger.insert_one(xp_entry)
    
    # Update user XP
    user_xp = await db.user_xp.find_one({'user_id': user_id})
    
    if user_xp:
        new_total = user_xp['total_xp'] + amount
        new_level = calculate_level(new_total)
        
        update_data = {
            'total_xp': new_total,
            'level': new_level,
            'last_activity': datetime.utcnow()
        }
        
        # Update counters based on source
        if source == 'quiz':
            update_data['quizzes_completed'] = user_xp.get('quizzes_completed', 0) + 1
        elif source == 'eco_action':
            update_data['eco_actions_completed'] = user_xp.get('eco_actions_completed', 0) + 1
        
        await db.user_xp.update_one(
            {'user_id': user_id},
            {'$set': update_data}
        )
    else:
        # Create new user XP record
        await db.user_xp.insert_one({
            'user_id': user_id,
            'total_xp': amount,
            'level': calculate_level(amount),
            'badges': [],
            'streak_days': 0,
            'last_activity': datetime.utcnow(),
            'quizzes_completed': 1 if source == 'quiz' else 0,
            'eco_actions_completed': 1 if source == 'eco_action' else 0
        })
    
    return amount

def calculate_level(total_xp: int) -> int:
    """Calculate user level based on total XP"""
    # Simple level calculation: 100 XP per level
    return max(1, total_xp // 100)
