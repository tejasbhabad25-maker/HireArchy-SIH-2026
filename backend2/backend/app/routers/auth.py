from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user
from app.db.supabase_client import SupabaseNotConfigured, get_service_client, get_user_client
from app.models.schemas import AuthResponse, LoginRequest, ProfileResponse, SignupRequest

router = APIRouter()


def _supabase_error(exc: Exception) -> HTTPException:
    if isinstance(exc, SupabaseNotConfigured):
        return HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))
    return HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def signup(payload: SignupRequest):
    """
    Creates the Supabase auth user, then creates the matching row in
    public.profiles (role, full_name) via the service client so RLS
    (which normally only lets a user insert their *own* profile after
    they're authenticated) doesn't block the very first write.
    """
    try:
        anon_client = get_user_client()
        auth_resp = anon_client.auth.sign_up(
            {
                "email": payload.email,
                "password": payload.password,
                "options": {"data": {"full_name": payload.full_name, "role": payload.role.value}},
            }
        )
    except Exception as exc:
        raise _supabase_error(exc)

    if not auth_resp.user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Sign up failed.")

    user_id = auth_resp.user.id

    try:
        service_client = get_service_client()
        service_client.table("profiles").upsert(
            {
                "id": user_id,
                "email": payload.email,
                "full_name": payload.full_name,
                "role": payload.role.value,
                "status_flags": {},
            }
        ).execute()
        # Seed the role-specific attributes row so later PATCHes are updates, not inserts.
        if payload.role.value == "STUDENT":
            service_client.table("student_attributes").upsert(
                {"student_id": user_id, "branch": "", "passing_year": 0, "cgpa": 0}
            ).execute()
    except Exception as exc:
        raise _supabase_error(exc)

    session = auth_resp.session
    if not session:
        # Email confirmation is likely required by the Supabase project settings.
        raise HTTPException(
            status_code=status.HTTP_202_ACCEPTED,
            detail="Account created. Please confirm your email before logging in.",
        )

    profile = ProfileResponse(
        id=user_id,
        email=payload.email,
        full_name=payload.full_name,
        role=payload.role,
        status_flags={},
        created_at=auth_resp.user.created_at,
    )
    return AuthResponse(access_token=session.access_token, refresh_token=session.refresh_token, user=profile)


@router.post("/login", response_model=AuthResponse)
async def login(payload: LoginRequest):
    try:
        anon_client = get_user_client()
        auth_resp = anon_client.auth.sign_in_with_password(
            {"email": payload.email, "password": payload.password}
        )
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f"Invalid credentials: {exc}")

    if not auth_resp.session or not auth_resp.user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials.")

    try:
        user_client = get_user_client(auth_resp.session.access_token)
        profile_row = (
            user_client.table("profiles").select("*").eq("id", auth_resp.user.id).single().execute()
        )
        profile_data = profile_row.data
    except Exception as exc:
        raise _supabase_error(exc)

    profile = ProfileResponse(**profile_data)
    return AuthResponse(
        access_token=auth_resp.session.access_token,
        refresh_token=auth_resp.session.refresh_token,
        user=profile,
    )


@router.get("/me", response_model=ProfileResponse)
async def get_me(current_user: CurrentUser = Depends(get_current_user)):
    try:
        client = get_user_client(current_user.access_token)
        resp = client.table("profiles").select("*").eq("id", current_user.id).single().execute()
    except Exception as exc:
        raise _supabase_error(exc)

    if not resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")
    return ProfileResponse(**resp.data)


@router.post("/logout")
async def logout(current_user: CurrentUser = Depends(get_current_user)):
    try:
        client = get_user_client(current_user.access_token)
        client.auth.sign_out()
    except Exception:
        pass
    return {"message": "Logged out."}
