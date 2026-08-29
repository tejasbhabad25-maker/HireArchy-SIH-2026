from typing import List

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.supabase_client import get_user_client
from app.engine.role_landing_predictor import predict_role_landing
from app.models.schemas import JobMatchResponse, JobPostingCreate, JobPostingResponse

router = APIRouter()


@router.get("/", response_model=List[JobPostingResponse])
async def list_jobs(active_only: bool = True, current_user: CurrentUser = Depends(get_current_user)):
    client = get_user_client(current_user.access_token)
    query = client.table("jobs").select("*")
    if active_only:
        query = query.eq("is_active", True)
    resp = query.order("created_at", desc=True).execute()
    return [JobPostingResponse(**row) for row in (resp.data or [])]


@router.post("/", response_model=JobPostingResponse, status_code=status.HTTP_201_CREATED)
async def create_job(job: JobPostingCreate, current_user: CurrentUser = Depends(require_roles("COMPANY"))):
    client = get_user_client(current_user.access_token)
    row = job.model_dump()
    row["company_id"] = current_user.id
    resp = client.table("jobs").insert(row).execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not create job.")
    return JobPostingResponse(**resp.data[0])


@router.get("/{job_id}", response_model=JobPostingResponse)
async def get_job(job_id: str, current_user: CurrentUser = Depends(get_current_user)):
    client = get_user_client(current_user.access_token)
    resp = client.table("jobs").select("*").eq("id", job_id).single().execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    return JobPostingResponse(**resp.data)


@router.get("/{job_id}/match", response_model=JobMatchResponse)
async def get_role_landing_match(job_id: str, current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    """Role Landing Probability Engine for one job, for the currently logged-in student."""
    client = get_user_client(current_user.access_token)

    job_resp = client.table("jobs").select("*").eq("id", job_id).single().execute()
    if not job_resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    student_resp = (
        client.table("student_attributes").select("*").eq("student_id", current_user.id).single().execute()
    )
    if not student_resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complete your student profile first.")

    return predict_role_landing(student_resp.data, job_resp.data)


@router.get("/me/matches", response_model=List[JobMatchResponse])
async def get_my_matches(current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    """
    Targeted Opportunity Stream: every active job scored against the student's
    verified skill matrix, filtered to jobs the student is at least partially
    eligible for. This powers the student's job feed.
    """
    client = get_user_client(current_user.access_token)

    student_resp = (
        client.table("student_attributes").select("*").eq("student_id", current_user.id).single().execute()
    )
    if not student_resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complete your student profile first.")

    jobs_resp = client.table("jobs").select("*").eq("is_active", True).execute()
    matches = [predict_role_landing(student_resp.data, job) for job in (jobs_resp.data or [])]
    matches.sort(key=lambda m: m.match_percentage, reverse=True)
    return matches


@router.patch("/{job_id}", response_model=JobPostingResponse)
async def update_job(
    job_id: str, job: JobPostingCreate, current_user: CurrentUser = Depends(require_roles("COMPANY"))
):
    client = get_user_client(current_user.access_token)
    resp = (
        client.table("jobs")
        .update(job.model_dump())
        .eq("id", job_id)
        .eq("company_id", current_user.id)
        .execute()
    )
    if not resp.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Job not found or you don't own this posting."
        )
    return JobPostingResponse(**resp.data[0])


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def close_job(job_id: str, current_user: CurrentUser = Depends(require_roles("COMPANY"))):
    client = get_user_client(current_user.access_token)
    client.table("jobs").update({"is_active": False}).eq("id", job_id).eq(
        "company_id", current_user.id
    ).execute()
    return None
