"""
Role Landing Probability Engine + Smart Course Engine.

Given a student's verified_skill_matrix (and CGPA/backlogs/branch/passing_year)
and a job's eligibility criteria + required_skill_matrix, compute:
  - a hard eligibility check (CGPA, backlogs, branch, passing year)
  - a weighted skill-match percentage ("78% match for Backend Engineer")
  - the specific gap areas (skills below the required tier)
  - recommended courses that close those gaps
"""
from typing import Any, Dict, List

from app.models.schemas import JobMatchResponse

_TIER_RANK = {"BEGINNER": 1, "INTERMEDIATE": 2, "ADVANCED": 3}

# Lightweight, extensible catalog for the Smart Course Engine. In production
# this would live in its own `courses` table; a static map is enough to make
# the recommendation feature functionally real today.
_COURSE_CATALOG: Dict[str, List[Dict[str, str]]] = {
    "DSA": [
        {"name": "Data Structures & Algorithms Specialization", "provider": "Coursera", "type": "paid",
         "url": "https://www.coursera.org/specializations/data-structures-algorithms"},
        {"name": "NeetCode 150", "provider": "neetcode.io", "type": "open-source",
         "url": "https://neetcode.io/practice"},
    ],
    "PYTHON": [
        {"name": "Python for Everybody", "provider": "Coursera", "type": "paid",
         "url": "https://www.coursera.org/specializations/python"},
        {"name": "The Python Tutorial", "provider": "docs.python.org", "type": "open-source",
         "url": "https://docs.python.org/3/tutorial/"},
    ],
    "DBMS": [
        {"name": "Database Management Essentials", "provider": "Coursera", "type": "paid",
         "url": "https://www.coursera.org/learn/database-management"},
        {"name": "CS50's Introduction to Databases with SQL", "provider": "edX", "type": "open-source",
         "url": "https://www.edx.org/learn/sql/harvard-university-cs50-s-introduction-to-databases-with-sql"},
    ],
    "FRONTEND": [
        {"name": "Meta Front-End Developer", "provider": "Coursera", "type": "paid",
         "url": "https://www.coursera.org/professional-certificates/meta-front-end-developer"},
        {"name": "The Odin Project - Full Stack JavaScript", "provider": "theodinproject.com", "type": "open-source",
         "url": "https://www.theodinproject.com/"},
    ],
    "BACKEND": [
        {"name": "Meta Back-End Developer", "provider": "Coursera", "type": "paid",
         "url": "https://www.coursera.org/professional-certificates/meta-back-end-developer"},
        {"name": "FastAPI Official Tutorial", "provider": "fastapi.tiangolo.com", "type": "open-source",
         "url": "https://fastapi.tiangolo.com/tutorial/"},
    ],
    "VLSI": [
        {"name": "VLSI CAD Part I: Logic", "provider": "Coursera", "type": "paid",
         "url": "https://www.coursera.org/learn/vlsi-cad-logic"},
        {"name": "OpenLane / Skywater PDK docs", "provider": "efabless", "type": "open-source",
         "url": "https://github.com/The-OpenROAD-Project/OpenLane"},
    ],
    "EMBEDDED": [
        {"name": "Embedded Systems Essentials with ARM", "provider": "edX", "type": "paid",
         "url": "https://www.edx.org/learn/embedded-systems"},
        {"name": "FreeRTOS Kernel Developer Docs", "provider": "freertos.org", "type": "open-source",
         "url": "https://www.freertos.org/Documentation/RTOS_book.html"},
    ],
    "CLOUD": [
        {"name": "AWS Cloud Practitioner Essentials", "provider": "AWS Skill Builder", "type": "paid",
         "url": "https://skillbuilder.aws/"},
        {"name": "Kubernetes Basics", "provider": "kubernetes.io", "type": "open-source",
         "url": "https://kubernetes.io/docs/tutorials/kubernetes-basics/"},
    ],
}
_DEFAULT_COURSES = [
    {"name": "freeCodeCamp curriculum", "provider": "freeCodeCamp", "type": "open-source",
     "url": "https://www.freecodecamp.org/learn"},
]


def _eligibility(student: Dict[str, Any], job: Dict[str, Any]) -> tuple[bool, List[str]]:
    reasons: List[str] = []
    eligible = True

    if student.get("cgpa", 0) < job.get("min_cgpa", 0):
        eligible = False
        reasons.append(f"CGPA {student.get('cgpa')} is below minimum required {job.get('min_cgpa')}")

    if student.get("active_backlogs", 0) > job.get("max_backlogs", 0):
        eligible = False
        reasons.append(
            f"{student.get('active_backlogs')} active backlog(s) exceed max allowed {job.get('max_backlogs')}"
        )

    eligible_branches = job.get("eligible_branches") or []
    if eligible_branches and student.get("branch") not in eligible_branches:
        eligible = False
        reasons.append(f"Branch '{student.get('branch')}' not in eligible branches {eligible_branches}")

    passing_years = job.get("passing_years") or []
    if passing_years and student.get("passing_year") not in passing_years:
        eligible = False
        reasons.append(f"Passing year {student.get('passing_year')} not in {passing_years}")

    if not reasons:
        reasons.append("Meets all academic eligibility criteria")

    return eligible, reasons


def _skill_match(
    student_skills: Dict[str, str], required_skills: Dict[str, str]
) -> tuple[float, List[Dict[str, str]]]:
    if not required_skills:
        return 100.0, []

    total_weight = 0.0
    earned_weight = 0.0
    gaps: List[Dict[str, str]] = []

    for skill, required_tier in required_skills.items():
        required_rank = _TIER_RANK.get(str(required_tier).upper(), 1)
        total_weight += required_rank

        student_tier = student_skills.get(skill)
        student_rank = _TIER_RANK.get(str(student_tier).upper(), 0) if student_tier else 0

        earned_weight += min(student_rank, required_rank)

        if student_rank < required_rank:
            gaps.append(
                {
                    "skill": skill,
                    "required_tier": str(required_tier).upper(),
                    "current_tier": str(student_tier).upper() if student_tier else "UNVERIFIED",
                }
            )

    match_pct = (earned_weight / total_weight * 100.0) if total_weight else 100.0
    return round(match_pct, 1), gaps


def recommend_courses_for_gaps(gaps: List[Dict[str, str]]) -> List[Dict[str, str]]:
    seen = set()
    recs: List[Dict[str, str]] = []
    for gap in gaps:
        skill_key = gap["skill"].upper()
        for course in _COURSE_CATALOG.get(skill_key, _DEFAULT_COURSES):
            key = (skill_key, course["name"])
            if key not in seen:
                seen.add(key)
                recs.append({**course, "for_skill": gap["skill"]})
    return recs


def predict_role_landing(student: Dict[str, Any], job: Dict[str, Any]) -> JobMatchResponse:
    eligible, reasons = _eligibility(student, job)
    match_pct, gaps = _skill_match(
        student.get("verified_skill_matrix") or {}, job.get("required_skill_matrix") or {}
    )
    courses = recommend_courses_for_gaps(gaps)

    return JobMatchResponse(
        job_id=str(job.get("id")),
        job_title=job.get("title", ""),
        company_id=str(job.get("company_id", "")),
        match_percentage=match_pct,
        eligible=eligible,
        eligibility_reasons=reasons,
        gap_areas=gaps,
        recommended_courses=courses,
    )
