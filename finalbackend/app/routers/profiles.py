from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.database import get_db_connection
from app.models.schemas import ProfileResponse, ProfileUpdate

router = APIRouter()


@router.get('/me', response_model=ProfileResponse)
async def get_my_profile(current_user: CurrentUser = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM profiles WHERE id = ?', (current_user.id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail='Profile not found')
    return ProfileResponse(
        id=row['id'],
        email=row['email'],
        full_name=row['full_name'],
        role=row['role'],
        avatar_url=row['avatar_url'],
        department=row['department'],
        designation=row['designation'],
        company_name=row['company_name'],
        created_at=row['created_at'],
        updated_at=row['updated_at']
    )


@router.put('/me', response_model=ProfileResponse)
async def update_my_profile(
    payload: ProfileUpdate,
    current_user: CurrentUser = Depends(get_current_user)
):
    conn = get_db_connection()
    cursor = conn.cursor()
    updates = []
    params = []
    if payload.full_name is not None:
        updates.append('full_name = ?')
        params.append(payload.full_name)
    if payload.avatar_url is not None:
        updates.append('avatar_url = ?')
        params.append(payload.avatar_url)
    if payload.department is not None:
        updates.append('department = ?')
        params.append(payload.department)
    if payload.designation is not None:
        updates.append('designation = ?')
        params.append(payload.designation)
    if payload.company_name is not None:
        updates.append('company_name = ?')
        params.append(payload.company_name)

    if not updates:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='No fields to update.')

    params.append(current_user.id)
    cursor.execute(f"UPDATE profiles SET {', '.join(updates)} WHERE id = ?", params)
    conn.commit()

    cursor.execute('SELECT * FROM profiles WHERE id = ?', (current_user.id,))
    row = cursor.fetchone()
    conn.close()
    return ProfileResponse(
        id=row['id'],
        email=row['email'],
        full_name=row['full_name'],
        role=row['role'],
        avatar_url=row['avatar_url'],
        department=row['department'],
        designation=row['designation'],
        company_name=row['company_name'],
        created_at=row['created_at'],
        updated_at=row['updated_at']
    )


@router.get('/', response_model=List[ProfileResponse])
async def list_profiles(
    role: Optional[str] = None,
    current_user: CurrentUser = Depends(require_roles('TPO', 'COMPANY', 'ACADEMICIAN'))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    if role:
        cursor.execute('SELECT * FROM profiles WHERE role = ?', (role.upper(),))
    else:
        cursor.execute('SELECT * FROM profiles')
    rows = cursor.fetchall()
    conn.close()
    return [
        ProfileResponse(
            id=r['id'],
            email=r['email'],
            full_name=r['full_name'],
            role=r['role'],
            avatar_url=r['avatar_url'],
            department=r['department'],
            designation=r['designation'],
            company_name=r['company_name'],
            created_at=r['created_at'],
            updated_at=r['updated_at']
        ) for r in rows
    ]


@router.get('/{profile_id}', response_model=ProfileResponse)
async def get_profile(
    profile_id: str,
    current_user: CurrentUser = Depends(get_current_user)
):
    """Get any profile by ID (from backend2)."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM profiles WHERE id = ?', (profile_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Profile not found.')
    return ProfileResponse(
        id=row['id'],
        email=row['email'],
        full_name=row['full_name'],
        role=row['role'],
        avatar_url=row['avatar_url'],
        department=row['department'],
        designation=row['designation'],
        company_name=row['company_name'],
        created_at=row['created_at'],
        updated_at=row['updated_at']
    )
