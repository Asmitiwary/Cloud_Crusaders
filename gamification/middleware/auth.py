import os
from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError

security = HTTPBearer()

JWT_SECRET = os.getenv('JWT_SECRET', 'your_super_secret_jwt_key_change_in_production')
ALGORITHM = 'HS256'

async def verify_token(credentials: HTTPAuthorizationCredentials = Security(security)):
    """Verify JWT token (shared secret with Node backend)"""
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        user_id = payload.get('id')
        
        if user_id is None:
            raise HTTPException(status_code=401, detail='Invalid authentication credentials')
        
        return user_id
    except JWTError:
        raise HTTPException(status_code=401, detail='Invalid authentication credentials')
