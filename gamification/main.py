import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from config.database import connect_to_mongo, close_mongo_connection
from routes import quiz, xp, eco, games

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

app = FastAPI(
    title='AaharVerse Gamification API',
    description='Gamification microservice for AaharVerse platform',
    version='1.0.0',
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv('FRONTEND_URL', 'http://localhost:3000')],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

# Include routers
app.include_router(quiz.router, prefix='/api')
app.include_router(xp.router, prefix='/api')
app.include_router(eco.router, prefix='/api')
app.include_router(games.router, prefix='/api')

@app.get('/')
async def root():
    return {
        'message': 'AaharVerse Gamification API',
        'version': '1.0.0',
        'status': 'running'
    }

@app.get('/health')
async def health_check():
    return {
        'success': True,
        'message': 'Gamification service is healthy',
        'service': 'gamification'
    }

if __name__ == '__main__':
    import uvicorn
    port = int(os.getenv('PORT', 8000))
    uvicorn.run('main:app', host='0.0.0.0', port=port, reload=True)
