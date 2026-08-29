import json
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.database import get_db_connection
from app.engine.role_landing_predictor import calculate_job_match
from app.models.schemas import (
    JobApplicationCreate,
    JobApplicationResponse,
    JobPostingCreate,
    JobPostingResponse,
)

router = APIRouter()


@router.get("/", response_model=List[JobPostingResponse])
async def list_jobs(
    current_user: Optional[CurrentUser] = Depends(get_current_user)
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM jobs ORDER BY created_at DESC")
    job_rows = cursor.fetchall()

    student_attrs = {}
    applied_job_ids = set()

    if current_user and current_user.role == "STUDENT":
        cursor.execute("SELECT * FROM student_attributes WHERE student_id = ?", (current_user.id,))
        attr_row = cursor.fetchone()
        if attr_row:
            student_attrs = dict(attr_row)

        cursor.execute("SELECT job_id FROM job_applications WHERE student_id = ?", (current_user.id,))
        applied_job_ids = {r["job_id"] for r in cursor.fetchall()}

    conn.close()

    results = []
    for j in job_rows:
        j_dict = dict(j)
        eligible_branches = json.loads(j["eligible_branches"]) if j["eligible_branches"] else []
        passing_years = json.loads(j["passing_years"]) if j["passing_years"] else []
        required_skills = json.loads(j["required_skill_matrix"]) if j["required_skill_matrix"] else {}

        match_pct = None
        is_eligible = True
        matching_skills = []
        missing_skills = []

        if student_attrs:
            match_pct, is_eligible, matching_skills, missing_skills = calculate_job_match(student_attrs, j_dict)

        results.append(
            JobPostingResponse(
                id=j["id"],
                company_id=j["company_id"],
                title=j["title"],
                company=j["company"],
                location=j["location"],
                salary=j["salary"],
                description=j["description"],
                min_cgpa=j["min_cgpa"],
                max_backlogs=j["max_backlogs"],
                eligible_branches=eligible_branches,
                passing_years=passing_years,
                required_skill_matrix=required_skills,
                is_mentorship_program=bool(j["is_mentorship_program"]),
                created_at=j["created_at"],
                match_percentage=match_pct or 85,
                is_eligible=is_eligible,
                has_applied=(j["id"] in applied_job_ids),
                matching_skills=matching_skills,
                missing_skills=missing_skills
            )
        )
    return results


@router.post("/", response_model=JobPostingResponse, status_code=status.HTTP_201_CREATED)
async def create_job(
    payload: JobPostingCreate,
    current_user: CurrentUser = Depends(require_roles("COMPANY", "TPO"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    job_id = f"job-{uuid.uuid4().hex[:8]}"
    now = datetime.now(timezone.utc).isoformat()

    cursor.execute(
        """INSERT INTO jobs 
        (id, company_id, title, company, location, salary, description, min_cgpa, max_backlogs, eligible_branches, passing_years, required_skill_matrix, is_mentorship_program, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            job_id,
            current_user.id,
            payload.title,
            payload.company,
            payload.location,
            payload.salary,
            payload.description,
            payload.min_cgpa,
            payload.max_backlogs,
            json.dumps(payload.eligible_branches),
            json.dumps(payload.passing_years),
            json.dumps(payload.required_skill_matrix),
            1 if payload.is_mentorship_program else 0,
            now
        )
    )
    conn.commit()
    conn.close()

    return JobPostingResponse(
        id=job_id,
        company_id=current_user.id,
        title=payload.title,
        company=payload.company,
        location=payload.location,
        salary=payload.salary,
        description=payload.description,
        min_cgpa=payload.min_cgpa,
        max_backlogs=payload.max_backlogs,
        eligible_branches=payload.eligible_branches,
        passing_years=payload.passing_years,
        required_skill_matrix=payload.required_skill_matrix,
        is_mentorship_program=payload.is_mentorship_program,
        created_at=now,
        match_percentage=100,
        is_eligible=True,
        has_applied=False,
        matching_skills=list(payload.required_skill_matrix.keys()),
        missing_skills=[]
    )


@router.post("/{job_id}/apply", response_model=JobApplicationResponse)
async def apply_to_job(
    job_id: str,
    payload: Optional[JobApplicationCreate] = None,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
    job = cursor.fetchone()
    if not job:
        conn.close()
        raise HTTPException(status_code=404, detail="Job not found")

    cursor.execute("SELECT * FROM job_applications WHERE job_id = ? AND student_id = ?", (job_id, current_user.id))
    existing = cursor.fetchone()
    if existing:
        conn.close()
        raise HTTPException(status_code=400, detail="You have already applied to this job posting.")

    app_id = f"app-{uuid.uuid4().hex[:10]}"
    now = datetime.now(timezone.utc).isoformat()
    note = payload.cover_note if payload else ""

    cursor.execute(
        "INSERT INTO job_applications (id, job_id, student_id, cover_note, status, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (app_id, job_id, current_user.id, note, "APPLIED", now)
    )
    conn.commit()
    conn.close()

    return JobApplicationResponse(
        id=app_id,
        job_id=job_id,
        student_id=current_user.id,
        job_title=job["title"],
        company_name=job["company"],
        status="APPLIED",
        applied_at=now
    )


@router.get("/my-applications", response_model=List[JobApplicationResponse])
async def get_my_applications(current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """SELECT a.id, a.job_id, a.student_id, a.status, a.created_at, j.title as job_title, j.company as company_name
        FROM job_applications a JOIN jobs j ON a.job_id = j.id
        WHERE a.student_id = ? ORDER BY a.created_at DESC""",
        (current_user.id,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [
        JobApplicationResponse(
            id=r["id"],
            job_id=r["job_id"],
            student_id=r["student_id"],
            job_title=r["job_title"],
            company_name=r["company_name"],
            status=r["status"],
            applied_at=r["created_at"]
        ) for r in rows
    ]
