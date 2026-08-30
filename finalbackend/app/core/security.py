import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

from app.core.config import settings

security_bearer = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    key = hashlib.pbkdf2_hmac(
        'sha256', password.encode('utf-8'), salt.encode('utf-8'), 100000
    )
    return salt + '$' + key.hex()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        salt, expected_hash = hashed_password.split('$')
        computed = hashlib.pbkdf2_hmac(
            'sha256', plain_password.encode('utf-8'), salt.encode('utf-8'), 100000
        )
        return hmac.compare_digest(computed.hex(), expected_hash)
    except Exception:
        return False


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({'exp': expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def _decode_demo_token(token: str) -> Optional[Dict[str, Any]]:
    """Handle demo tokens for easy local development."""
    if not token.startswith('demo-token-'):
        return None
    if 'tpo' in token.lower():
        return {'sub': 'tpo-0001-vikram-malhotra', 'email': 'tpo@hirearchy.edu', 'role': 'TPO', 'full_name': 'Dr. Vikram Malhotra'}
    if 'company' in token.lower() or 'recruiter' in token.lower():
        return {'sub': 'com-0001-sarah-jenkins', 'email': 'recruiter@google.com', 'role': 'COMPANY', 'full_name': 'Sarah Jenkins'}
    if 'faculty' in token.lower() or 'academic' in token.lower():
        return {'sub': 'aca-0001-priya-nair', 'email': 'faculty@hirearchy.edu', 'role': 'ACADEMICIAN', 'full_name': 'Prof. Priya Nair'}
    return {'sub': 'stu-0001-aarav-sharma', 'email': 'student@hirearchy.edu', 'role': 'STUDENT', 'full_name': 'Aarav Sharma'}


def decode_access_token(token: str) -> Dict[str, Any]:
    # Check demo tokens first (local dev convenience)
    demo_payload = _decode_demo_token(token)
    if demo_payload:
        return demo_payload

    # Try local JWT first
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    except jwt.PyJWTError:
        pass

    # Fallback: try Supabase JWT secret
    if settings.SUPABASE_JWT_SECRET:
        try:
            return jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=['HS256'],
                options={'verify_aud': False}
            )
        except jwt.PyJWTError:
            pass

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail='Invalid or expired authentication token',
        headers={'WWW-Authenticate': 'Bearer'},
    )


class CurrentUser(BaseModel):
    id: str
    email: str
    role: str
    full_name: str
    access_token: str


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
) -> CurrentUser:
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Authentication required',
            headers={'WWW-Authenticate': 'Bearer'},
        )
    payload = decode_access_token(credentials.credentials)
    user_id = payload.get('sub') or payload.get('id')
    email = payload.get('email', '')
    role = (
        payload.get('role') or
        (payload.get('user_metadata') or {}).get('role') or
        'STUDENT'
    ).upper()
    full_name = (
        payload.get('full_name') or
        (payload.get('user_metadata') or {}).get('full_name') or
        email.split('@')[0]
    )

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid token payload',
        )

    return CurrentUser(
        id=str(user_id),
        email=email,
        role=role,
        full_name=full_name,
        access_token=credentials.credentials,
    )


def require_roles(*allowed_roles: str):
    allowed = {r.upper() for r in allowed_roles}

    async def role_checker(current_user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if current_user.role not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f'Role {current_user.role} is not authorized. Required: {list(allowed)}',
            )
        return current_user

    return role_checker
