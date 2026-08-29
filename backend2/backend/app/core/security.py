from typing import List, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import jwt, JWTError
from pydantic import BaseModel

from app.core.config import settings
from app.db.supabase_client import get_user_client

security = HTTPBearer(auto_error=False)


class CurrentUser(BaseModel):
    id: str
    email: Optional[str] = None
    role: Optional[str] = None
    access_token: str


def _decode_supabase_jwt(token: str) -> dict:
    if not settings.SUPABASE_JWT_SECRET:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="SUPABASE_JWT_SECRET is not configured on the server.",
        )
    try:
        return jwt.decode(
            token,
            settings.SUPABASE_JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM],
            audience="authenticated",
        )
    except JWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid or expired token: {exc}",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> CurrentUser:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials
    payload = _decode_supabase_jwt(token)
    user_id = payload.get("sub")
    email = payload.get("email")

    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token missing subject.")

    # Role of record lives in public.profiles, not in the JWT, so we look it up
    # with a client scoped to this user's own token (RLS lets a user read their
    # own profile row).
    role: Optional[str] = payload.get("user_metadata", {}).get("role") if isinstance(
        payload.get("user_metadata"), dict
    ) else None

    try:
        client = get_user_client(token)
        resp = client.table("profiles").select("role, email").eq("id", user_id).single().execute()
        if resp.data:
            role = resp.data.get("role", role)
            email = resp.data.get("email", email)
    except Exception:
        # Supabase not configured / profile not yet created — fall back to JWT claims.
        pass

    return CurrentUser(id=user_id, email=email, role=role, access_token=token)


def require_roles(*allowed_roles: str):
    """Dependency factory: raises 403 unless current user's role is in allowed_roles."""

    async def _dependency(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if allowed_roles and (user.role is None or user.role.upper() not in {r.upper() for r in allowed_roles}):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"This action requires one of roles: {', '.join(allowed_roles)} (you are '{user.role}').",
            )
        return user

    return _dependency
