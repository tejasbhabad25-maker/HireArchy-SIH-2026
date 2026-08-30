import json
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.database import get_db_connection
from app.engine.role_landing_predictor import calculate_job_match, predict_role_landing
from app.models.schemas import (
    JobApplicationCreate,
    JobApplicationResponse,
    JobMatchResponse,
    JobPostingCreate,
    JobPostingResponse,
)

router = APIRouter()


@router.get("/", response_model=List[JobPostingResponse])
async def list_jobs(
    active_only: bool = True,
    current_user: Optional[CurrentUser] = Depends(get_current_user)
):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    if active_only:
        cursor.execute("SELECT * FROM jobs WHERE is_active = 1 ORDER BY created_at DESC")
    else:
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
                is_active=bool(j["is_active"] if "is_active" in j.keys() else 1),
                created_at=j["created_at"],
                match_percentage=match_pct or (85 if not student_attrs else match_pct),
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
        (id, company_id, title, company, location, salary, description, min_cgpa, max_backlogs, eligible_branches, passing_years, required_skill_matrix, is_mentorship_program, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            job_id,
            current_user.id,
            payload.title,
            payload.company or current_user.full_name,
            payload.location,
            payload.salary,
            payload.description,
            payload.min_cgpa,
            payload.max_backlogs,
            json.dumps(payload.eligible_branches),
            json.dumps(payload.passing_years),
            json.dumps(payload.required_skill_matrix),
            1 if payload.is_mentorship_program else 0,
            1,
            now
        )
    )
    conn.commit()
    conn.close()

    return JobPostingResponse(
        id=job_id,
        company_id=current_user.id,
        title=payload.title,
        company=payload.company or current_user.full_name,
        location=payload.location,
        salary=payload.salary,
        description=payload.description,
        min_cgpa=payload.min_cgpa,
        max_backlogs=payload.max_backlogs,
        eligible_branches=payload.eligible_branches,
        passing_years=payload.passing_years,
        required_skill_matrix=payload.required_skill_matrix,
        is_mentorship_program=payload.is_mentorship_program,
        is_active=True,
        created_at=now,
        match_percentage=100,
        is_eligible=True,
        has_applied=False,
        matching_skills=list(payload.required_skill_matrix.keys()),
        missing_skills=[]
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


@router.get("/me/matches", response_model=List[JobMatchResponse])
async def get_my_matches(current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    """
    Targeted Opportunity Stream: every active job scored against the student's
    verified skill matrix, with smart course recommendations.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM student_attributes WHERE student_id = ?", (current_user.id,))
    student_row = cursor.fetchone()
    if not student_row:
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complete your student profile first.")

    student_data = dict(student_row)
    if student_data.get("verified_skill_matrix") and isinstance(student_data["verified_skill_matrix"], str):
        try:
            student_data["verified_skill_matrix"] = json.loads(student_data["verified_skill_matrix"])
        except Exception:
            student_data["verified_skill_matrix"] = {}

    cursor.execute("SELECT * FROM jobs WHERE is_active = 1")
    jobs = cursor.fetchall()
    conn.close()

    matches = []
    for j in jobs:
        j_dict = dict(j)
        if j_dict.get("eligible_branches") and isinstance(j_dict["eligible_branches"], str):
            try:
                j_dict["eligible_branches"] = json.loads(j_dict["eligible_branches"])
            except Exception:
                j_dict["eligible_branches"] = []
        if j_dict.get("passing_years") and isinstance(j_dict["passing_years"], str):
            try:
                j_dict["passing_years"] = json.loads(j_dict["passing_years"])
            except Exception:
                j_dict["passing_years"] = []
        if j_dict.get("required_skill_matrix") and isinstance(j_dict["required_skill_matrix"], str):
            try:
                j_dict["required_skill_matrix"] = json.loads(j_dict["required_skill_matrix"])
            except Exception:
                j_dict["required_skill_matrix"] = {}

        match = predict_role_landing(student_data, j_dict)
        matches.append(match)

    matches.sort(key=lambda m: m.match_percentage, reverse=True)
    return matches


@router.get("/{job_id}", response_model=JobPostingResponse)
async def get_job(job_id: str, current_user: Optional[CurrentUser] = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
    j = cursor.fetchone()
    
    student_attrs = {}
    has_applied = False
    if current_user and current_user.role == "STUDENT":
        cursor.execute("SELECT * FROM student_attributes WHERE student_id = ?", (current_user.id,))
        attr_row = cursor.fetchone()
        if attr_row:
            student_attrs = dict(attr_row)
        cursor.execute("SELECT id FROM job_applications WHERE job_id = ? AND student_id = ?", (job_id, current_user.id))
        has_applied = bool(cursor.fetchone())

    conn.close()

    if not j:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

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

    return JobPostingResponse(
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
        is_active=bool(j["is_active"] if "is_active" in j.keys() else 1),
        created_at=j["created_at"],
        match_percentage=match_pct or (85 if not student_attrs else match_pct),
        is_eligible=is_eligible,
        has_applied=has_applied,
        matching_skills=matching_skills,
        missing_skills=missing_skills
    )


@router.get("/{job_id}/match", response_model=JobMatchResponse)
async def get_role_landing_match(job_id: str, current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    """Role Landing Probability Engine for one job, for the currently logged-in student."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
    job_row = cursor.fetchone()
    if not job_row:
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    cursor.execute("SELECT * FROM student_attributes WHERE student_id = ?", (current_user.id,))
    student_row = cursor.fetchone()
    conn.close()

    if not student_row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complete your student profile first.")

    student_data = dict(student_row)
    if student_data.get("verified_skill_matrix") and isinstance(student_data["verified_skill_matrix"], str):
        try:
            student_data["verified_skill_matrix"] = json.loads(student_data["verified_skill_matrix"])
        except Exception:
            student_data["verified_skill_matrix"] = {}

    job_data = dict(job_row)
    if job_data.get("eligible_branches") and isinstance(job_data["eligible_branches"], str):
        try:
            job_data["eligible_branches"] = json.loads(job_data["eligible_branches"])
        except Exception:
            job_data["eligible_branches"] = []
    if job_data.get("passing_years") and isinstance(job_data["passing_years"], str):
        try:
            job_data["passing_years"] = json.loads(job_data["passing_years"])
        except Exception:
            job_data["passing_years"] = []
    if job_data.get("required_skill_matrix") and isinstance(job_data["required_skill_matrix"], str):
        try:
            job_data["required_skill_matrix"] = json.loads(job_data["required_skill_matrix"])
        except Exception:
            job_data["required_skill_matrix"] = {}

    return predict_role_landing(student_data, job_data)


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


@router.patch("/{job_id}", response_model=JobPostingResponse)
async def update_job(
    job_id: str,
    job: JobPostingCreate,
    current_user: CurrentUser = Depends(require_roles("COMPANY", "TPO"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    if current_user.role == "COMPANY" and existing["company_id"] != current_user.id:
        conn.close()
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You don't own this posting.")

    cursor.execute(
        """UPDATE jobs SET 
            title = ?, company = ?, location = ?, salary = ?, description = ?,
            min_cgpa = ?, max_backlogs = ?, eligible_branches = ?, passing_years = ?,
            required_skill_matrix = ?, is_mentorship_program = ?
        WHERE id = ?""",
        (
            job.title,
            job.company or existing["company"],
            job.location,
            job.salary,
            job.description,
            job.min_cgpa,
            job.max_backlogs,
            json.dumps(job.eligible_branches),
            json.dumps(job.passing_years),
            json.dumps(job.required_skill_matrix),
            1 if job.is_mentorship_program else 0,
            job_id
        )
    )
    conn.commit()
    cursor.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
    updated = cursor.fetchone()
    conn.close()

    return JobPostingResponse(
        id=updated["id"],
        company_id=updated["company_id"],
        title=updated["title"],
        company=updated["company"],
        location=updated["location"],
        salary=updated["salary"],
        description=updated["description"],
        min_cgpa=updated["min_cgpa"],
        max_backlogs=updated["max_backlogs"],
        eligible_branches=json.loads(updated["eligible_branches"]) if updated["eligible_branches"] else [],
        passing_years=json.loads(updated["passing_years"]) if updated["passing_years"] else [],
        required_skill_matrix=json.loads(updated["required_skill_matrix"]) if updated["required_skill_matrix"] else {},
        is_mentorship_program=bool(updated["is_mentorship_program"]),
        is_active=bool(updated["is_active"] if "is_active" in updated.keys() else 1),
        created_at=updated["created_at"]
    )


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def close_job(
    job_id: str,
    current_user: CurrentUser = Depends(require_roles("COMPANY", "TPO"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM jobs WHERE id = ?", (job_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    if current_user.role == "COMPANY" and existing["company_id"] != current_user.id:
        conn.close()
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You don't own this posting.")

    cursor.execute("UPDATE jobs SET is_active = 0 WHERE id = ?", (job_id,))
    conn.commit()
    conn.close()
    return None
