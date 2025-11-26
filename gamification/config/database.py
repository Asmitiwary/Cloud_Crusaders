import os
from motor.motor_asyncio import AsyncIOMotorClient

MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/aaharverse')

class Database:
    client: AsyncIOMotorClient = None
    db = None

db = Database()

async def connect_to_mongo():
    """Connect to MongoDB"""
    db.client = AsyncIOMotorClient(MONGODB_URI)
    db.db = db.client.get_database()
    print("✅ Connected to MongoDB (Gamification Service)")

async def close_mongo_connection():
    """Close MongoDB connection"""
    db.client.close()
    print("❌ Closed MongoDB connection")

def get_database():
    """Get database instance"""
    return db.db
