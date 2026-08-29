from typing import List

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.supabase_client import get_user_client
from app.models.schemas import StudentAttributesResponse, StudentAttributesUpsert

router = APIRouter()


@router.get("/", response_model=List[StudentAttributesResponse])
async def list_students(
    branch: str | None = None,
    min_cgpa: float | None = None,
    current_user: CurrentUser = Depends(require_roles("TPO", "COMPANY")),
):
    """TPO / Company view of the student pool (RLS still applies via the caller's JWT)."""
    client = get_user_client(current_user.access_token)
    query = client.table("student_attributes").select("*")
    if branch:
        query = query.eq("branch", branch)
    if min_cgpa is not None:
        query = query.gte("cgpa", min_cgpa)
    resp = query.execute()
    return [StudentAttributesResponse(**row) for row in (resp.data or [])]


@router.get("/me", response_model=StudentAttributesResponse)
async def get_my_attributes(current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    client = get_user_client(current_user.access_token)
    resp = client.table("student_attributes").select("*").eq("student_id", current_user.id).single().execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student attributes not found.")
    return StudentAttributesResponse(**resp.data)


@router.put("/me", response_model=StudentAttributesResponse)
async def update_my_attributes(
    payload: StudentAttributesUpsert, current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    """Also drives the skill matrix editor + resume URL + CP metrics widgets."""
    client = get_user_client(current_user.access_token)
    row = payload.model_dump()
    row["student_id"] = current_user.id
    resp = client.table("student_attributes").upsert(row).execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not save student attributes.")
    return StudentAttributesResponse(**resp.data[0])


@router.get("/{student_id}", response_model=StudentAttributesResponse)
async def get_student(student_id: str, current_user: CurrentUser = Depends(get_current_user)):
    client = get_user_client(current_user.access_token)
    resp = client.table("student_attributes").select("*").eq("student_id", student_id).single().execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")
    return StudentAttributesResponse(**resp.data)


@router.post("/me/sync-cp-metrics")
async def sync_cp_metrics(current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    """
    Placeholder for the CP API Aggregator (LeetCode / Codeforces / HackerRank).
    Wire real API calls here (LeetCode GraphQL, Codeforces REST, HackerRank)
    and upsert the result into student_attributes.cp_metrics.
    """
    return {
        "message": "CP metrics sync is a stub. Provide LeetCode/Codeforces/HackerRank "
        "usernames and swap this for real API calls.",
        "synced": False,
    }
