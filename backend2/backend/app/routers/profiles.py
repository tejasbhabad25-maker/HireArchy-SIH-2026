from typing import List

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.supabase_client import get_user_client
from app.models.schemas import ProfileResponse, ProfileUpdate

router = APIRouter()


@router.get("/", response_model=List[ProfileResponse])
async def list_profiles(
    role: str | None = None,
    current_user: CurrentUser = Depends(require_roles("TPO", "COMPANY", "ACADEMICIAN")),
):
    """Directory search — e.g. TPO browsing students, Company browsing candidates."""
    client = get_user_client(current_user.access_token)
    query = client.table("profiles").select("*")
    if role:
        query = query.eq("role", role.upper())
    resp = query.execute()
    return [ProfileResponse(**row) for row in (resp.data or [])]


@router.get("/{profile_id}", response_model=ProfileResponse)
async def get_profile(profile_id: str, current_user: CurrentUser = Depends(get_current_user)):
    client = get_user_client(current_user.access_token)
    resp = client.table("profiles").select("*").eq("id", profile_id).single().execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")
    return ProfileResponse(**resp.data)


@router.put("/me", response_model=ProfileResponse)
async def update_my_profile(update: ProfileUpdate, current_user: CurrentUser = Depends(get_current_user)):
    client = get_user_client(current_user.access_token)
    payload = update.model_dump(exclude_unset=True)
    if not payload:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields to update.")
    resp = client.table("profiles").update(payload).eq("id", current_user.id).execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")
    return ProfileResponse(**resp.data[0])
