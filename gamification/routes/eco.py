from fastapi import APIRouter, Depends
from typing import List
from datetime import datetime

from models.eco import EcoAction, Challenge
from middleware.auth import verify_token
from config.database import get_database
from services.xp_calculator import calculate_eco_xp, add_xp_to_user
from services.badge_service import check_and_unlock_badges

router = APIRouter(prefix='/eco', tags=['Eco Actions'])

@router.post('/actions', response_model=dict)
async def submit_eco_action(
    action: EcoAction,
    user_id: str = Depends(verify_token)
):
    """Submit an eco-action and earn XP"""
    db = get_database()
    
    # Calculate XP and tier
    xp_earned, impact_tier = await calculate_eco_xp(action.co2_saved_kg)
    
    # Create eco action record
    action_dict = action.dict()
    action_dict['user_id'] = user_id
    action_dict['impact_tier'] = impact_tier
    action_dict['xp_earned'] = xp_earned
    action_dict['created_at'] = datetime.utcnow()
    
    result = await db.eco_actions.insert_one(action_dict)
    
    # Add XP to user
    await add_xp_to_user(
        db,
        user_id,
        xp_earned,
        'eco_action',
        f'Eco action: {action.action_type} - {action.description}',
        str(result.inserted_id)
    )
    
    # Check for new badges
    new_badges = await check_and_unlock_badges(db, user_id)
    
    return {
        'success': True,
        'action_id': str(result.inserted_id),
        'impact_tier': impact_tier,
        'xp_earned': xp_earned,
        'co2_saved_kg': action.co2_saved_kg,
        'new_badges': [badge.dict() for badge in new_badges]
    }

@router.get('/actions/my-actions', response_model=List[dict])
async def get_my_eco_actions(
    user_id: str = Depends(verify_token)
):
    """Get user's eco actions"""
    db = get_database()
    
    actions = await db.eco_actions.find({'user_id': user_id}).sort('created_at', -1).to_list(100)
    
    for action in actions:
        action['_id'] = str(action['_id'])
    
    # Calculate total impact
    total_co2_saved = sum(action.get('co2_saved_kg', 0) for action in actions)
    
    return {
        'success': True,
        'count': len(actions),
        'total_co2_saved_kg': total_co2_saved,
        'actions': actions
    }

@router.get('/challenges', response_model=List[dict])
async def get_challenges(
    user_id: str = Depends(verify_token)
):
    """Get active sustainability challenges"""
    db = get_database()
    
    challenges = await db.challenges.find({'is_active': True}).to_list(100)
    
    for challenge in challenges:
        challenge['_id'] = str(challenge['_id'])
    
    return challenges

@router.post('/challenges', response_model=dict)
async def create_challenge(
    challenge: Challenge,
    user_id: str = Depends(verify_token)
):
    """Create a new challenge (admin only in production)"""
    db = get_database()
    
    challenge_dict = challenge.dict()
    challenge_dict['created_at'] = datetime.utcnow()
    
    result = await db.challenges.insert_one(challenge_dict)
    
    return {
        'success': True,
        'message': 'Challenge created successfully',
        'challenge_id': str(result.inserted_id)
    }

@router.get('/impact-summary', response_model=dict)
async def get_impact_summary(
    user_id: str = Depends(verify_token)
):
    """Get user's environmental impact summary"""
    db = get_database()
    
    # Get all user's eco actions
    actions = await db.eco_actions.find({'user_id': user_id}).to_list(1000)
    
    total_co2_saved = sum(action.get('co2_saved_kg', 0) for action in actions)
    
    # Count by tier
    tier_counts = {'low': 0, 'medium': 0, 'high': 0}
    for action in actions:
        tier = action.get('impact_tier', 'low')
        tier_counts[tier] = tier_counts.get(tier, 0) + 1
    
    # Equivalent impact (fun facts)
    trees_equivalent = round(total_co2_saved / 21, 2)  # 1 tree absorbs ~21kg CO2/year
    car_miles_saved = round(total_co2_saved / 0.404, 2)  # ~0.404 kg CO2 per mile
    
    return {
        'success': True,
        'total_actions': len(actions),
        'total_co2_saved_kg': round(total_co2_saved, 2),
        'tier_breakdown': tier_counts,
        'equivalents': {
            'trees_planted': trees_equivalent,
            'car_miles_saved': car_miles_saved
        }
    }
