from collections import Counter, defaultdict
from datetime import datetime

from fastapi import APIRouter, Depends

from app.core.security import CurrentUser, require_roles
from app.db.supabase_client import get_user_client
from app.models.schemas import PlacementStats, SkillGapRadar

router = APIRouter()


@router.get("/placement-stats", response_model=PlacementStats)
async def get_placement_stats(current_user: CurrentUser = Depends(require_roles("TPO"))):
    client = get_user_client(current_user.access_token)

    students = (client.table("student_attributes").select("*").execute()).data or []
    noc_approved = (
        client.table("noc_requests").select("student_id").eq("status", "APPROVED").execute()
    ).data or []

    total_students = len(students)
    placed_ids = {row["student_id"] for row in noc_approved}
    placed_students = len(placed_ids)
    placement_rate = round((placed_students / total_students * 100), 2) if total_students else 0.0
    avg_cgpa = round(sum(s.get("cgpa") or 0 for s in students) / total_students, 2) if total_students else 0.0

    company_counts = Counter()
    for row in (client.table("noc_requests").select("company_name, status").execute()).data or []:
        if row["status"] == "APPROVED":
            company_counts[row["company_name"]] += 1

    branch_totals: dict[str, dict[str, int]] = defaultdict(lambda: {"placed": 0, "total": 0})
    for s in students:
        branch = s.get("branch") or "Unknown"
        branch_totals[branch]["total"] += 1
        if s.get("student_id") in placed_ids:
            branch_totals[branch]["placed"] += 1

    return PlacementStats(
        total_students=total_students,
        placed_students=placed_students,
        placement_rate=placement_rate,
        average_cgpa=avg_cgpa,
        company_placements=dict(company_counts),
        branch_wise=[{"branch": b, **v} for b, v in branch_totals.items()],
        year=datetime.now().year,
    )


@router.get("/skill-gap-radar", response_model=SkillGapRadar)
async def get_skill_gap_radar(current_user: CurrentUser = Depends(require_roles("TPO"))):
    """
    Curriculum-Industry Skill Gap Radar: aggregate heatmap of verified skill
    tiers across the whole student body, surfacing institutional deficiencies.
    """
    client = get_user_client(current_user.access_token)
    students = (client.table("student_attributes").select("verified_skill_matrix").execute()).data or []

    distribution: dict[str, Counter] = defaultdict(Counter)
    for s in students:
        matrix = s.get("verified_skill_matrix") or {}
        for skill, tier in matrix.items():
            distribution[skill][str(tier).upper()] += 1

    skill_distribution = {skill: dict(tiers) for skill, tiers in distribution.items()}

    weakest = []
    for skill, tiers in skill_distribution.items():
        total = sum(tiers.values())
        weak = tiers.get("BEGINNER", 0) + tiers.get("UNVERIFIED", 0)
        weak_pct = round((weak / total * 100), 1) if total else 0.0
        weakest.append({"skill": skill, "weak_percentage": weak_pct, "sample_size": total})
    weakest.sort(key=lambda x: x["weak_percentage"], reverse=True)

    return SkillGapRadar(skill_distribution=skill_distribution, weakest_skills=weakest[:10])


@router.get("/job-analytics")
async def get_job_analytics(current_user: CurrentUser = Depends(require_roles("TPO", "COMPANY"))):
    client = get_user_client(current_user.access_token)
    jobs = (client.table("jobs").select("id, is_active, is_mentorship_program").execute()).data or []
    return {
        "total_jobs": len(jobs),
        "active_jobs": sum(1 for j in jobs if j.get("is_active")),
        "mentorship_programs": sum(1 for j in jobs if j.get("is_mentorship_program")),
    }
