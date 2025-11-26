from fastapi import APIRouter, Depends, HTTPException
from typing import List
from datetime import datetime
from bson import ObjectId

from models.quiz import Quiz, QuizAttempt
from middleware.auth import verify_token
from config.database import get_database
from services.xp_calculator import calculate_quiz_xp, add_xp_to_user
from services.badge_service import check_and_unlock_badges

router = APIRouter(prefix='/quizzes', tags=['Quizzes'])

@router.get('/', response_model=dict)
async def get_quizzes(
    category: str = None,
    vegetarian_only: bool = False,
    user_id: str = Depends(verify_token)
):
    """Get all quizzes with optional filters"""
    db = get_database()
    
    query = {}
    if category:
        query['category'] = category
    if vegetarian_only:
        query['is_vegetarian_friendly'] = True
    
    quizzes = await db.quizzes.find(query).to_list(100)
    
    # Convert ObjectId to string and remove correct answers
    result = []
    for quiz in quizzes:
        quiz['_id'] = str(quiz['_id'])
        # Remove correct answer flags for security
        for question in quiz['questions']:
            for option in question['options']:
                option.pop('is_correct', None)
        result.append(quiz)
    
    return {'quizzes': result}

@router.post('/', response_model=dict)
async def create_quiz(
    quiz: Quiz,
    user_id: str = Depends(verify_token)
):
    """Create a new quiz (admin only in production)"""
    db = get_database()
    
    quiz_dict = quiz.dict()
    quiz_dict['created_at'] = datetime.utcnow()
    
    result = await db.quizzes.insert_one(quiz_dict)
    quiz_dict['_id'] = str(result.inserted_id)
    
    return {
        'success': True,
        'message': 'Quiz created successfully',
        'quiz_id': str(result.inserted_id)
    }

@router.get('/{quiz_id}', response_model=dict)
async def get_quiz(
    quiz_id: str,
    user_id: str = Depends(verify_token)
):
    """Get a specific quiz"""
    db = get_database()
    
    try:
        quiz = await db.quizzes.find_one({'_id': ObjectId(quiz_id)})
    except:
        raise HTTPException(status_code=400, detail='Invalid quiz ID')
    
    if not quiz:
        raise HTTPException(status_code=404, detail='Quiz not found')
    
    quiz['_id'] = str(quiz['_id'])
    
    # Remove correct answer flags
    for question in quiz['questions']:
        for option in question['options']:
            option.pop('is_correct', None)
    
    return quiz

@router.post('/{quiz_id}/attempt', response_model=dict)
async def attempt_quiz(
    quiz_id: str,
    attempt: QuizAttempt,
    user_id: str = Depends(verify_token)
):
    """Submit quiz attempt and calculate score"""
    db = get_database()
    
    # Get quiz
    try:
        quiz = await db.quizzes.find_one({'_id': ObjectId(quiz_id)})
    except:
        raise HTTPException(status_code=400, detail='Invalid quiz ID')
    
    if not quiz:
        raise HTTPException(status_code=404, detail='Quiz not found')
    
    # Calculate score
    score = 0
    total_questions = len(quiz['questions'])
    
    for answer in attempt.answers:
        if answer.question_index < 0 or answer.question_index >= total_questions:
            continue
        
        question = quiz['questions'][answer.question_index]
        if answer.selected_option_index < 0 or answer.selected_option_index >= len(question['options']):
            continue
        
        if question['options'][answer.selected_option_index]['is_correct']:
            score += 1
    
    # Calculate XP
    xp_earned = await calculate_quiz_xp(score, total_questions)
    
    # Save attempt
    attempt_dict = {
        'user_id': user_id,
        'quiz_id': quiz_id,
        'answers': [a.dict() for a in attempt.answers],
        'score': score,
        'total_questions': total_questions,
        'xp_earned': xp_earned,
        'completed_at': datetime.utcnow()
    }
    
    result = await db.quiz_attempts.insert_one(attempt_dict)
    
    # Add XP to user
    await add_xp_to_user(
        db,
        user_id,
        xp_earned,
        'quiz',
        f'Completed quiz: {quiz["title"]}',
        str(result.inserted_id)
    )
    
    # Check for new badges
    new_badges = await check_and_unlock_badges(db, user_id)
    
    return {
        'success': True,
        'score': score,
        'total_questions': total_questions,
        'percentage': (score / total_questions) * 100,
        'xp_earned': xp_earned,
        'new_badges': [badge.dict() for badge in new_badges]
    }

@router.get('/attempts/my-attempts', response_model=List[dict])
async def get_my_attempts(
    user_id: str = Depends(verify_token)
):
    """Get user's quiz attempts"""
    db = get_database()
    
    attempts = await db.quiz_attempts.find({'user_id': user_id}).sort('completed_at', -1).to_list(100)
    
    for attempt in attempts:
        attempt['_id'] = str(attempt['_id'])
    
    return attempts
