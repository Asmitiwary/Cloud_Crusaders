from models.xp import Badge

# Define all available badges
BADGES = [
    Badge(
        name='Beginner',
        description='Welcome to AaharVerse!',
        icon='🌱',
        xp_required=0
    ),
    Badge(
        name='Learner',
        description='Completed your first quiz',
        icon='📚',
        xp_required=100
    ),
    Badge(
        name='Eco Warrior',
        description='Completed 5 eco-actions',
        icon='🌍',
        xp_required=500,
        special_requirement='5_eco_actions'
    ),
    Badge(
        name='Quiz Master',
        description='Completed 10 quizzes',
        icon='🏆',
        xp_required=1000,
        special_requirement='10_quizzes'
    ),
    Badge(
        name='Sustainability Champion',
        description='Completed 20 eco-actions',
        icon='♻️',
        xp_required=2000,
        special_requirement='20_eco_actions'
    ),
    Badge(
        name='Nutrition Expert',
        description='Reached level 10',
        icon='🥗',
        xp_required=1000
    ),
    Badge(
        name='Wellness Guru',
        description='Reached level 20',
        icon='🧘',
        xp_required=2000
    )
]

async def check_and_unlock_badges(db, user_id: str):
    """Check if user has unlocked any new badges"""
    user_xp = await db.user_xp.find_one({'user_id': user_id})
    
    if not user_xp:
        return []
    
    current_badges = user_xp.get('badges', [])
    new_badges = []
    
    for badge in BADGES:
        # Skip if already unlocked
        if badge.name in current_badges:
            continue
        
        # Check XP requirement
        if user_xp['total_xp'] < badge.xp_required:
            continue
        
        # Check special requirements
        if badge.special_requirement:
            if badge.special_requirement == '5_eco_actions':
                if user_xp.get('eco_actions_completed', 0) < 5:
                    continue
            elif badge.special_requirement == '10_quizzes':
                if user_xp.get('quizzes_completed', 0) < 10:
                    continue
            elif badge.special_requirement == '20_eco_actions':
                if user_xp.get('eco_actions_completed', 0) < 20:
                    continue
        
        # Unlock badge
        new_badges.append(badge.name)
    
    # Update user badges
    if new_badges:
        await db.user_xp.update_one(
            {'user_id': user_id},
            {'$addToSet': {'badges': {'$each': new_badges}}}
        )
    
    return [badge for badge in BADGES if badge.name in new_badges]

async def get_user_badges(db, user_id: str):
    """Get all badges for a user"""
    user_xp = await db.user_xp.find_one({'user_id': user_id})
    
    if not user_xp:
        return []
    
    user_badge_names = user_xp.get('badges', [])
    return [badge for badge in BADGES if badge.name in user_badge_names]
