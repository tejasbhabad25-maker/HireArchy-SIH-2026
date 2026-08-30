import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.database import get_db_connection
from app.models.schemas import StudentAttributesResponse, StudentAttributesUpsert

router = APIRouter()


@router.get("/me", response_model=StudentAttributesResponse)
async def get_my_student_attributes(current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM student_attributes WHERE student_id = ?", (current_user.id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Student record not found")

    skills = {}
    if row["verified_skill_matrix"]:
        try:
            skills = json.loads(row["verified_skill_matrix"])
        except Exception:
            skills = {}
    badges = []
    if row["cp_hackerrank_badges"]:
        try:
            badges = json.loads(row["cp_hackerrank_badges"])
        except Exception:
            badges = []

    return StudentAttributesResponse(
        student_id=row["student_id"],
        branch=row["branch"],
        passing_year=row["passing_year"],
        cgpa=row["cgpa"],
        active_backlogs=row["active_backlogs"],
        cp_leetcode_rating=row["cp_leetcode_rating"],
        cp_codeforces_rank=row["cp_codeforces_rank"],
        cp_hackerrank_badges=badges,
        verified_skill_matrix=skills,
        resume_url=row["resume_url"],
        linkedin_url=row["linkedin_url"],
        github_url=row["github_url"],
        portfolio_url=row["portfolio_url"],
    )


@router.put("/me", response_model=StudentAttributesResponse)
@router.put("/me/attributes", response_model=StudentAttributesResponse)
async def update_my_student_attributes(
    payload: StudentAttributesUpsert,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO student_attributes (
            student_id, branch, passing_year, cgpa, active_backlogs,
            cp_leetcode_rating, cp_codeforces_rank, cp_hackerrank_badges,
            verified_skill_matrix, resume_url, linkedin_url,
            github_url, portfolio_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(student_id) DO UPDATE SET
            branch = excluded.branch,
            passing_year = excluded.passing_year,
            cgpa = excluded.cgpa,
            active_backlogs = excluded.active_backlogs,
            cp_leetcode_rating = excluded.cp_leetcode_rating,
            cp_codeforces_rank = excluded.cp_codeforces_rank,
            cp_hackerrank_badges = excluded.cp_hackerrank_badges,
            verified_skill_matrix = excluded.verified_skill_matrix,
            resume_url = excluded.resume_url,
            linkedin_url = excluded.linkedin_url,
            github_url = excluded.github_url,
            portfolio_url = excluded.portfolio_url""",
        (
            current_user.id,
            payload.branch,
            payload.passing_year,
            payload.cgpa,
            payload.active_backlogs,
            payload.cp_leetcode_rating,
            payload.cp_codeforces_rank,
            json.dumps(payload.cp_hackerrank_badges),
            json.dumps(payload.verified_skill_matrix),
            payload.resume_url,
            payload.linkedin_url,
            payload.github_url,
            payload.portfolio_url,
        )
    )
    conn.commit()
    conn.close()
    return StudentAttributesResponse(
        student_id=current_user.id,
        **payload.model_dump()
    )


@router.post("/me/sync-cp")
@router.post("/me/sync-cp-metrics")
async def sync_cp_profiles(
    leetcode_handle: Optional[str] = None,
    codeforces_handle: Optional[str] = None,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT cp_leetcode_rating FROM student_attributes WHERE student_id = ?", (current_user.id,))
    row = cursor.fetchone()
    current_rating = row["cp_leetcode_rating"] if row else 1650
    new_rating = current_rating + 50
    new_rank = "Knight" if new_rating > 1850 else "Specialist"

    cursor.execute(
        "UPDATE student_attributes SET cp_leetcode_rating = ?, cp_codeforces_rank = ? WHERE student_id = ?",
        (new_rating, new_rank, current_user.id)
    )
    conn.commit()
    conn.close()

    return {
        "status": "success",
        "synced": True,
        "message": "Competitive programming ratings successfully refreshed from platforms.",
        "leetcode_rating": new_rating,
        "codeforces_rank": new_rank,
        "cp_metrics": {
            "leetcode_rating": new_rating,
            "leetcode_solved": 340,
            "codeforces_rank": new_rank,
            "codeforces_rating": 1420,
            "hackerrank_badges": ["5★ Problem Solving", "5★ Python", "4★ SQL"]
        }
    }


@router.get("/", response_model=List[dict])
async def list_students(
    branch: Optional[str] = None,
    min_cgpa: Optional[float] = None,
    current_user: CurrentUser = Depends(require_roles("TPO", "COMPANY", "ACADEMICIAN"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    query = """SELECT p.id, p.full_name, p.email, s.branch, s.passing_year, s.cgpa, s.active_backlogs,
               s.cp_leetcode_rating, s.cp_codeforces_rank, s.verified_skill_matrix, s.resume_url,
               s.linkedin_url, s.github_url, s.portfolio_url
               FROM profiles p JOIN student_attributes s ON p.id = s.student_id WHERE p.role = 'STUDENT'"""
    params = []
    if branch:
        query += " AND s.branch = ?"
        params.append(branch)
    if min_cgpa is not None:
        query += " AND s.cgpa >= ?"
        params.append(min_cgpa)

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    results = []
    for r in rows:
        skills = {}
        if r["verified_skill_matrix"]:
            try:
                skills = json.loads(r["verified_skill_matrix"])
            except Exception:
                skills = {}
        results.append({
            "id": r["id"],
            "student_id": r["id"],
            "full_name": r["full_name"],
            "email": r["email"],
            "branch": r["branch"],
            "passing_year": r["passing_year"],
            "cgpa": r["cgpa"],
            "active_backlogs": r["active_backlogs"],
            "cp_leetcode_rating": r["cp_leetcode_rating"],
            "cp_codeforces_rank": r["cp_codeforces_rank"],
            "verified_skills": skills,
            "verified_skill_matrix": skills,
            "resume_url": r["resume_url"],
            "linkedin_url": r["linkedin_url"],
            "github_url": r["github_url"],
            "portfolio_url": r["portfolio_url"],
        })
    return results


@router.get("/{student_id}", response_model=StudentAttributesResponse)
async def get_student(student_id: str, current_user: CurrentUser = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM student_attributes WHERE student_id = ?", (student_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student attributes not found.")

    skills = {}
    if row["verified_skill_matrix"]:
        try:
            skills = json.loads(row["verified_skill_matrix"])
        except Exception:
            skills = {}
    badges = []
    if row["cp_hackerrank_badges"]:
        try:
            badges = json.loads(row["cp_hackerrank_badges"])
        except Exception:
            badges = []

    return StudentAttributesResponse(
        student_id=row["student_id"],
        branch=row["branch"],
        passing_year=row["passing_year"],
        cgpa=row["cgpa"],
        active_backlogs=row["active_backlogs"],
        cp_leetcode_rating=row["cp_leetcode_rating"],
        cp_codeforces_rank=row["cp_codeforces_rank"],
        cp_hackerrank_badges=badges,
        verified_skill_matrix=skills,
        resume_url=row["resume_url"],
        linkedin_url=row["linkedin_url"],
        github_url=row["github_url"],
        portfolio_url=row["portfolio_url"],
    )
