import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/aaharverse')

# Sample quizzes (10 total, 3 vegetarian-friendly)
QUIZZES = [
    {
        'title': 'Vegetarian Nutrition Basics',
        'description': 'Test your knowledge of vegetarian nutrition fundamentals',
        'category': 'vegetarian',
        'difficulty': 'easy',
        'is_vegetarian_friendly': True,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'Which nutrient is often a concern in vegetarian diets?',
                'options': [
                    {'text': 'Vitamin C', 'is_correct': False},
                    {'text': 'Vitamin B12', 'is_correct': True},
                    {'text': 'Vitamin A', 'is_correct': False},
                    {'text': 'Vitamin E', 'is_correct': False}
                ],
                'explanation': 'Vitamin B12 is primarily found in animal products, so vegetarians need to ensure adequate intake through fortified foods or supplements.'
            },
            {
                'question': 'Which plant-based food is a complete protein?',
                'options': [
                    {'text': 'Rice', 'is_correct': False},
                    {'text': 'Quinoa', 'is_correct': True},
                    {'text': 'Wheat', 'is_correct': False},
                    {'text': 'Corn', 'is_correct': False}
                ],
                'explanation': 'Quinoa contains all nine essential amino acids, making it a complete protein source.'
            },
            {
                'question': 'What is the best plant-based source of iron?',
                'options': [
                    {'text': 'Spinach and lentils', 'is_correct': True},
                    {'text': 'Bananas', 'is_correct': False},
                    {'text': 'Apples', 'is_correct': False},
                    {'text': 'Cucumbers', 'is_correct': False}
                ],
                'explanation': 'Dark leafy greens like spinach and legumes like lentils are excellent sources of non-heme iron.'
            }
        ]
    },
    {
        'title': 'Plant-Based Protein Power',
        'description': 'Learn about protein sources in vegetarian diets',
        'category': 'vegetarian',
        'difficulty': 'medium',
        'is_vegetarian_friendly': True,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'How much protein do adults typically need per day?',
                'options': [
                    {'text': '0.8g per kg body weight', 'is_correct': True},
                    {'text': '2g per kg body weight', 'is_correct': False},
                    {'text': '0.2g per kg body weight', 'is_correct': False},
                    {'text': '5g per kg body weight', 'is_correct': False}
                ],
                'explanation': 'The recommended dietary allowance for protein is 0.8 grams per kilogram of body weight for adults.'
            },
            {
                'question': 'Which combination creates a complete protein?',
                'options': [
                    {'text': 'Rice and beans', 'is_correct': True},
                    {'text': 'Pasta and tomatoes', 'is_correct': False},
                    {'text': 'Bread and butter', 'is_correct': False},
                    {'text': 'Potatoes and salt', 'is_correct': False}
                ],
                'explanation': 'Rice and beans complement each other to provide all essential amino acids.'
            },
            {
                'question': 'Which has the highest protein content per serving?',
                'options': [
                    {'text': 'Tofu', 'is_correct': True},
                    {'text': 'Lettuce', 'is_correct': False},
                    {'text': 'Watermelon', 'is_correct': False},
                    {'text': 'Cucumber', 'is_correct': False}
                ],
                'explanation': 'Tofu is a protein-rich food with about 10g of protein per 100g serving.'
            }
        ]
    },
    {
        'title': 'Vegan Vitamin Essentials',
        'description': 'Essential vitamins for plant-based diets',
        'category': 'vegetarian',
        'difficulty': 'hard',
        'is_vegetarian_friendly': True,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'Which vitamin D source is suitable for vegans?',
                'options': [
                    {'text': 'Fortified plant milk', 'is_correct': True},
                    {'text': 'Fish oil', 'is_correct': False},
                    {'text': 'Egg yolks', 'is_correct': False},
                    {'text': 'Cheese', 'is_correct': False}
                ],
                'explanation': 'Fortified plant-based milks and sunlight exposure are vegan sources of vitamin D.'
            },
            {
                'question': 'What enhances iron absorption from plant foods?',
                'options': [
                    {'text': 'Vitamin C', 'is_correct': True},
                    {'text': 'Calcium', 'is_correct': False},
                    {'text': 'Sodium', 'is_correct': False},
                    {'text': 'Sugar', 'is_correct': False}
                ],
                'explanation': 'Vitamin C significantly enhances the absorption of non-heme iron from plant sources.'
            },
            {
                'question': 'Which nutrient is crucial for vegans to supplement?',
                'options': [
                    {'text': 'B12', 'is_correct': True},
                    {'text': 'Vitamin C', 'is_correct': False},
                    {'text': 'Fiber', 'is_correct': False},
                    {'text': 'Carbohydrates', 'is_correct': False}
                ],
                'explanation': 'Vitamin B12 is not naturally found in plant foods and must be supplemented in vegan diets.'
            }
        ]
    },
    {
        'title': 'Macronutrients 101',
        'description': 'Understanding carbs, proteins, and fats',
        'category': 'nutrition',
        'difficulty': 'easy',
        'is_vegetarian_friendly': False,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'How many calories are in 1 gram of protein?',
                'options': [
                    {'text': '4 calories', 'is_correct': True},
                    {'text': '9 calories', 'is_correct': False},
                    {'text': '2 calories', 'is_correct': False},
                    {'text': '7 calories', 'is_correct': False}
                ],
                'explanation': 'Protein provides 4 calories per gram, same as carbohydrates.'
            },
            {
                'question': 'Which macronutrient has the most calories per gram?',
                'options': [
                    {'text': 'Fat', 'is_correct': True},
                    {'text': 'Protein', 'is_correct': False},
                    {'text': 'Carbohydrates', 'is_correct': False},
                    {'text': 'Fiber', 'is_correct': False}
                ],
                'explanation': 'Fat provides 9 calories per gram, more than double that of protein or carbs.'
            },
            {
                'question': 'What is the primary function of carbohydrates?',
                'options': [
                    {'text': 'Energy', 'is_correct': True},
                    {'text': 'Muscle building', 'is_correct': False},
                    {'text': 'Bone strength', 'is_correct': False},
                    {'text': 'Vision', 'is_correct': False}
                ],
                'explanation': 'Carbohydrates are the body\'s primary source of energy.'
            }
        ]
    },
    {
        'title': 'Hydration and Health',
        'description': 'The importance of staying hydrated',
        'category': 'general',
        'difficulty': 'easy',
        'is_vegetarian_friendly': False,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'How much water should adults drink daily?',
                'options': [
                    {'text': '8 glasses (2 liters)', 'is_correct': True},
                    {'text': '1 glass', 'is_correct': False},
                    {'text': '20 glasses', 'is_correct': False},
                    {'text': 'No specific amount', 'is_correct': False}
                ],
                'explanation': 'The general recommendation is about 8 glasses or 2 liters of water per day.'
            },
            {
                'question': 'What percentage of the human body is water?',
                'options': [
                    {'text': '60%', 'is_correct': True},
                    {'text': '20%', 'is_correct': False},
                    {'text': '90%', 'is_correct': False},
                    {'text': '10%', 'is_correct': False}
                ],
                'explanation': 'The human body is approximately 60% water.'
            },
            {
                'question': 'Which is a sign of dehydration?',
                'options': [
                    {'text': 'Dark urine', 'is_correct': True},
                    {'text': 'Clear urine', 'is_correct': False},
                    {'text': 'Increased energy', 'is_correct': False},
                    {'text': 'Better focus', 'is_correct': False}
                ],
                'explanation': 'Dark-colored urine is a common sign of dehydration.'
            }
        ]
    },
    {
        'title': 'Heart-Healthy Eating',
        'description': 'Foods and habits for cardiovascular health',
        'category': 'nutrition',
        'difficulty': 'medium',
        'is_vegetarian_friendly': False,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'Which type of fat is heart-healthy?',
                'options': [
                    {'text': 'Unsaturated fats', 'is_correct': True},
                    {'text': 'Trans fats', 'is_correct': False},
                    {'text': 'Saturated fats', 'is_correct': False},
                    {'text': 'Hydrogenated fats', 'is_correct': False}
                ],
                'explanation': 'Unsaturated fats (mono and polyunsaturated) are beneficial for heart health.'
            },
            {
                'question': 'Which food is rich in omega-3 fatty acids?',
                'options': [
                    {'text': 'Salmon', 'is_correct': True},
                    {'text': 'White bread', 'is_correct': False},
                    {'text': 'Candy', 'is_correct': False},
                    {'text': 'Soda', 'is_correct': False}
                ],
                'explanation': 'Fatty fish like salmon are excellent sources of omega-3 fatty acids.'
            },
            {
                'question': 'What should you limit for heart health?',
                'options': [
                    {'text': 'Sodium', 'is_correct': True},
                    {'text': 'Fiber', 'is_correct': False},
                    {'text': 'Vegetables', 'is_correct': False},
                    {'text': 'Water', 'is_correct': False}
                ],
                'explanation': 'Excessive sodium intake can increase blood pressure and heart disease risk.'
            }
        ]
    },
    {
        'title': 'Diabetes and Diet',
        'description': 'Managing blood sugar through nutrition',
        'category': 'nutrition',
        'difficulty': 'medium',
        'is_vegetarian_friendly': False,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'What is the glycemic index?',
                'options': [
                    {'text': 'Measure of how foods affect blood sugar', 'is_correct': True},
                    {'text': 'Measure of protein content', 'is_correct': False},
                    {'text': 'Measure of vitamin content', 'is_correct': False},
                    {'text': 'Measure of calories', 'is_correct': False}
                ],
                'explanation': 'The glycemic index measures how quickly foods raise blood glucose levels.'
            },
            {
                'question': 'Which has a low glycemic index?',
                'options': [
                    {'text': 'Lentils', 'is_correct': True},
                    {'text': 'White bread', 'is_correct': False},
                    {'text': 'Candy', 'is_correct': False},
                    {'text': 'Soda', 'is_correct': False}
                ],
                'explanation': 'Lentils have a low glycemic index and cause a gradual rise in blood sugar.'
            },
            {
                'question': 'What helps stabilize blood sugar?',
                'options': [
                    {'text': 'Fiber', 'is_correct': True},
                    {'text': 'Sugar', 'is_correct': False},
                    {'text': 'Refined carbs', 'is_correct': False},
                    {'text': 'Alcohol', 'is_correct': False}
                ],
                'explanation': 'Fiber slows digestion and helps prevent blood sugar spikes.'
            }
        ]
    },
    {
        'title': 'Sports Nutrition Fundamentals',
        'description': 'Fueling your athletic performance',
        'category': 'nutrition',
        'difficulty': 'medium',
        'is_vegetarian_friendly': False,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'When should you eat before exercise?',
                'options': [
                    {'text': '2-3 hours before', 'is_correct': True},
                    {'text': 'Immediately before', 'is_correct': False},
                    {'text': '10 minutes before', 'is_correct': False},
                    {'text': 'Never eat before exercise', 'is_correct': False}
                ],
                'explanation': 'Eating 2-3 hours before exercise allows for proper digestion and energy availability.'
            },
            {
                'question': 'What is the best post-workout snack?',
                'options': [
                    {'text': 'Protein and carbs', 'is_correct': True},
                    {'text': 'Only protein', 'is_correct': False},
                    {'text': 'Only carbs', 'is_correct': False},
                    {'text': 'Only fats', 'is_correct': False}
                ],
                'explanation': 'Combining protein and carbs post-workout aids muscle recovery and glycogen replenishment.'
            },
            {
                'question': 'Why is hydration important during exercise?',
                'options': [
                    {'text': 'Maintains performance and prevents fatigue', 'is_correct': True},
                    {'text': 'Increases muscle size', 'is_correct': False},
                    {'text': 'Reduces appetite', 'is_correct': False},
                    {'text': 'Improves sleep', 'is_correct': False}
                ],
                'explanation': 'Proper hydration maintains blood volume, regulates temperature, and sustains performance.'
            }
        ]
    },
    {
        'title': 'Digestive Health Basics',
        'description': 'Understanding gut health and digestion',
        'category': 'nutrition',
        'difficulty': 'easy',
        'is_vegetarian_friendly': False,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'What promotes healthy digestion?',
                'options': [
                    {'text': 'Fiber', 'is_correct': True},
                    {'text': 'Sugar', 'is_correct': False},
                    {'text': 'Processed foods', 'is_correct': False},
                    {'text': 'Alcohol', 'is_correct': False}
                ],
                'explanation': 'Dietary fiber promotes regular bowel movements and supports gut health.'
            },
            {
                'question': 'What are probiotics?',
                'options': [
                    {'text': 'Beneficial bacteria', 'is_correct': True},
                    {'text': 'Harmful bacteria', 'is_correct': False},
                    {'text': 'Vitamins', 'is_correct': False},
                    {'text': 'Minerals', 'is_correct': False}
                ],
                'explanation': 'Probiotics are live beneficial bacteria that support digestive health.'
            },
            {
                'question': 'Which food contains probiotics?',
                'options': [
                    {'text': 'Yogurt', 'is_correct': True},
                    {'text': 'White bread', 'is_correct': False},
                    {'text': 'Candy', 'is_correct': False},
                    {'text': 'Soda', 'is_correct': False}
                ],
                'explanation': 'Yogurt with live cultures is a good source of probiotics.'
            }
        ]
    },
    {
        'title': 'Antioxidants and Immunity',
        'description': 'Boosting your immune system through nutrition',
        'category': 'nutrition',
        'difficulty': 'hard',
        'is_vegetarian_friendly': False,
        'xp_reward': 50,
        'questions': [
            {
                'question': 'What are antioxidants?',
                'options': [
                    {'text': 'Compounds that protect cells from damage', 'is_correct': True},
                    {'text': 'Types of bacteria', 'is_correct': False},
                    {'text': 'Harmful substances', 'is_correct': False},
                    {'text': 'Synthetic chemicals', 'is_correct': False}
                ],
                'explanation': 'Antioxidants neutralize free radicals and protect cells from oxidative damage.'
            },
            {
                'question': 'Which vitamin is a powerful antioxidant?',
                'options': [
                    {'text': 'Vitamin C', 'is_correct': True},
                    {'text': 'Vitamin D', 'is_correct': False},
                    {'text': 'Vitamin K', 'is_correct': False},
                    {'text': 'Vitamin B12', 'is_correct': False}
                ],
                'explanation': 'Vitamin C is a potent antioxidant that supports immune function.'
            },
            {
                'question': 'Which food is rich in antioxidants?',
                'options': [
                    {'text': 'Blueberries', 'is_correct': True},
                    {'text': 'White rice', 'is_correct': False},
                    {'text': 'Butter', 'is_correct': False},
                    {'text': 'Sugar', 'is_correct': False}
                ],
                'explanation': 'Blueberries are packed with antioxidants, particularly anthocyanins.'
            }
        ]
    }
]

# Sample challenges (3 sustainability challenges)
CHALLENGES = [
    {
        'title': 'Meatless Monday Challenge',
        'description': 'Go vegetarian every Monday for a month',
        'challenge_type': 'sustainability',
        'goal': 'Complete 4 Meatless Mondays',
        'xp_reward': 200,
        'duration_days': 30,
        'is_active': True
    },
    {
        'title': 'Local Food Champion',
        'description': 'Buy locally sourced produce for 2 weeks',
        'challenge_type': 'sustainability',
        'goal': 'Purchase local food for 14 days',
        'xp_reward': 150,
        'duration_days': 14,
        'is_active': True
    },
    {
        'title': 'Zero Waste Warrior',
        'description': 'Reduce food waste to zero for one week',
        'challenge_type': 'sustainability',
        'goal': 'No food waste for 7 days',
        'xp_reward': 100,
        'duration_days': 7,
        'is_active': True
    }
]

async def seed_gamification_data():
    """Seed quizzes and challenges"""
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client.get_database()  # Use database from URI (aaharverse)
    
    try:
        # Clear existing data
        await db.quizzes.delete_many({})
        await db.challenges.delete_many({})
        
        print('🗑️  Cleared existing gamification data')
        
        # Insert quizzes
        for quiz in QUIZZES:
            quiz['created_at'] = datetime.utcnow()
        
        result = await db.quizzes.insert_many(QUIZZES)
        print(f'✅ Created {len(result.inserted_ids)} quizzes (3 vegetarian-friendly)')
        
        # Insert challenges
        for challenge in CHALLENGES:
            challenge['created_at'] = datetime.utcnow()
        
        result = await db.challenges.insert_many(CHALLENGES)
        print(f'✅ Created {len(result.inserted_ids)} sustainability challenges')
        
        print('\n🎉 Gamification seed data created successfully!\n')
        
    except Exception as error:
        print(f'❌ Seed error: {error}')
    finally:
        client.close()

if __name__ == '__main__':
    asyncio.run(seed_gamification_data())
