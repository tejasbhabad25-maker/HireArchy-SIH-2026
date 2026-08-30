"""
Role Landing Probability Engine + Smart Course Engine (backend2 — full spec).

Also exposes calculate_job_match() from backend for inline job listing.
"""
import json
from typing import Any, Dict, List, Tuple

from app.models.schemas import JobMatchResponse

# ---------------------------------------------------------------------------
# Tier ranks — ADVANCED and EXPERT are treated equivalently at rank 3
# ---------------------------------------------------------------------------
_TIER_RANK = {'BEGINNER': 1, 'INTERMEDIATE': 2, 'ADVANCED': 3, 'EXPERT': 3}

# ---------------------------------------------------------------------------
# Smart Course Catalog (backend2)
# ---------------------------------------------------------------------------
_COURSE_CATALOG: Dict[str, List[Dict[str, str]]] = {
    'DSA': [
        {'name': 'Data Structures & Algorithms Specialization', 'provider': 'Coursera', 'type': 'paid',
         'url': 'https://www.coursera.org/specializations/data-structures-algorithms'},
        {'name': 'NeetCode 150', 'provider': 'neetcode.io', 'type': 'open-source',
         'url': 'https://neetcode.io/practice'},
    ],
    'PYTHON': [
        {'name': 'Python for Everybody', 'provider': 'Coursera', 'type': 'paid',
         'url': 'https://www.coursera.org/specializations/python'},
        {'name': 'The Python Tutorial', 'provider': 'docs.python.org', 'type': 'open-source',
         'url': 'https://docs.python.org/3/tutorial/'},
    ],
    'DBMS': [
        {'name': 'Database Management Essentials', 'provider': 'Coursera', 'type': 'paid',
         'url': 'https://www.coursera.org/learn/database-management'},
        {'name': "CS50's Introduction to Databases with SQL", 'provider': 'edX', 'type': 'open-source',
         'url': 'https://www.edx.org/learn/sql/harvard-university-cs50-s-introduction-to-databases-with-sql'},
    ],
    'FRONTEND': [
        {'name': 'Meta Front-End Developer', 'provider': 'Coursera', 'type': 'paid',
         'url': 'https://www.coursera.org/professional-certificates/meta-front-end-developer'},
        {'name': 'The Odin Project - Full Stack JavaScript', 'provider': 'theodinproject.com', 'type': 'open-source',
         'url': 'https://www.theodinproject.com/'},
    ],
    'BACKEND': [
        {'name': 'Meta Back-End Developer', 'provider': 'Coursera', 'type': 'paid',
         'url': 'https://www.coursera.org/professional-certificates/meta-back-end-developer'},
        {'name': 'FastAPI Official Tutorial', 'provider': 'fastapi.tiangolo.com', 'type': 'open-source',
         'url': 'https://fastapi.tiangolo.com/tutorial/'},
    ],
    'ML': [
        {'name': 'Machine Learning Specialization', 'provider': 'Coursera', 'type': 'paid',
         'url': 'https://www.coursera.org/specializations/machine-learning-introduction'},
        {'name': 'fast.ai Practical Deep Learning', 'provider': 'fast.ai', 'type': 'open-source',
         'url': 'https://course.fast.ai/'},
    ],
    'VLSI': [
        {'name': 'VLSI CAD Part I: Logic', 'provider': 'Coursera', 'type': 'paid',
         'url': 'https://www.coursera.org/learn/vlsi-cad-logic'},
        {'name': 'OpenLane / Skywater PDK docs', 'provider': 'efabless', 'type': 'open-source',
         'url': 'https://github.com/The-OpenROAD-Project/OpenLane'},
    ],
    'EMBEDDED': [
        {'name': 'Embedded Systems Essentials with ARM', 'provider': 'edX', 'type': 'paid',
         'url': 'https://www.edx.org/learn/embedded-systems'},
        {'name': 'FreeRTOS Kernel Developer Docs', 'provider': 'freertos.org', 'type': 'open-source',
         'url': 'https://www.freertos.org/Documentation/RTOS_book.html'},
    ],
    'CLOUD': [
        {'name': 'AWS Cloud Practitioner Essentials', 'provider': 'AWS Skill Builder', 'type': 'paid',
         'url': 'https://skillbuilder.aws/'},
        {'name': 'Kubernetes Basics', 'provider': 'kubernetes.io', 'type': 'open-source',
         'url': 'https://kubernetes.io/docs/tutorials/kubernetes-basics/'},
    ],
    'NETWORKS': [
        {'name': 'Computer Networking: Principles, Protocols and Practice', 'provider': 'UCLouvain', 'type': 'open-source',
         'url': 'https://www.computer-networking.info/'},
    ],
}
_DEFAULT_COURSES = [
    {'name': 'freeCodeCamp curriculum', 'provider': 'freeCodeCamp', 'type': 'open-source',
     'url': 'https://www.freecodecamp.org/learn'},
]

# ---------------------------------------------------------------------------
# Legacy TIER_WEIGHTS for backward-compat (backend's calculate_job_match)
# ---------------------------------------------------------------------------
TIER_WEIGHTS = {'BEGINNER': 1, 'INTERMEDIATE': 2, 'EXPERT': 3, 'ADVANCED': 3}


def calculate_job_match(
    student_attrs: Dict[str, Any],
    job_posting: Dict[str, Any]
) -> Tuple[int, bool, List[str], List[str]]:
    """
    Inline match used when listing jobs (backend-style).
    Returns (match_pct, is_eligible, matching_skills, missing_skills).
    """
    student_cgpa = float(student_attrs.get('cgpa', 0.0) or 0.0)
    student_branch = student_attrs.get('branch', '')
    student_backlogs = int(student_attrs.get('active_backlogs', 0) or 0)
    student_skills = student_attrs.get('verified_skill_matrix', {})
    if isinstance(student_skills, str):
        try:
            student_skills = json.loads(student_skills)
        except Exception:
            student_skills = {}

    min_cgpa = float(job_posting.get('min_cgpa', 0.0) or 0.0)
    max_backlogs = int(job_posting.get('max_backlogs', 0) or 0)
    eligible_branches = job_posting.get('eligible_branches', [])
    if isinstance(eligible_branches, str):
        try:
            eligible_branches = json.loads(eligible_branches)
        except Exception:
            eligible_branches = []

    required_skills = job_posting.get('required_skill_matrix', {})
    if isinstance(required_skills, str):
        try:
            required_skills = json.loads(required_skills)
        except Exception:
            required_skills = {}

    is_cgpa_ok = (student_cgpa >= min_cgpa)
    is_backlogs_ok = (student_backlogs <= max_backlogs)
    is_branch_ok = (not eligible_branches or student_branch in eligible_branches)
    is_eligible = is_cgpa_ok and is_backlogs_ok and is_branch_ok

    if not required_skills:
        return (95 if is_eligible else 60, is_eligible, [], [])

    matching_skills = []
    missing_skills = []
    total_skill_weight = 0
    earned_skill_weight = 0

    for req_skill, req_level in required_skills.items():
        req_val = TIER_WEIGHTS.get(req_level.upper(), 2)
        total_skill_weight += req_val
        student_level = student_skills.get(req_skill.upper(), student_skills.get(req_skill, None))
        if student_level:
            student_val = TIER_WEIGHTS.get(student_level.upper(), 0)
            if student_val >= req_val:
                earned_skill_weight += req_val
                matching_skills.append(f'{req_skill} ({student_level})')
            else:
                earned_skill_weight += (student_val / req_val) * req_val
                matching_skills.append(f'{req_skill} ({student_level} - required {req_level})')
        else:
            missing_skills.append(f'{req_skill} ({req_level})')

    skill_pct = (earned_skill_weight / total_skill_weight) if total_skill_weight > 0 else 1.0
    base_match = skill_pct * 70.0
    cgpa_bonus = min(30.0, (student_cgpa / 10.0) * 30.0) if is_eligible else 10.0
    match_percentage = int(round(base_match + cgpa_bonus))
    match_percentage = max(15, min(100, match_percentage))

    return (match_percentage, is_eligible, matching_skills, missing_skills)


# ---------------------------------------------------------------------------
# Full Role Landing Probability Engine (backend2-style)
# ---------------------------------------------------------------------------

def _eligibility(student: Dict[str, Any], job: Dict[str, Any]) -> Tuple[bool, List[str]]:
    reasons: List[str] = []
    eligible = True

    if student.get('cgpa', 0) < job.get('min_cgpa', 0):
        eligible = False
        reasons.append(f"CGPA {student.get('cgpa')} is below minimum required {job.get('min_cgpa')}")

    if student.get('active_backlogs', 0) > job.get('max_backlogs', 0):
        eligible = False
        reasons.append(
            f"{student.get('active_backlogs')} active backlog(s) exceed max allowed {job.get('max_backlogs')}"
        )

    eligible_branches = job.get('eligible_branches') or []
    if isinstance(eligible_branches, str):
        try:
            eligible_branches = json.loads(eligible_branches)
        except Exception:
            eligible_branches = []
    if eligible_branches and student.get('branch') not in eligible_branches:
        eligible = False
        reasons.append(f"Branch '{student.get('branch')}' not in eligible branches {eligible_branches}")

    passing_years = job.get('passing_years') or []
    if isinstance(passing_years, str):
        try:
            passing_years = json.loads(passing_years)
        except Exception:
            passing_years = []
    if passing_years and student.get('passing_year') not in passing_years:
        eligible = False
        reasons.append(f"Passing year {student.get('passing_year')} not in {passing_years}")

    if not reasons:
        reasons.append('Meets all academic eligibility criteria')

    return eligible, reasons


def _skill_match(
    student_skills: Dict[str, str], required_skills: Dict[str, str]
) -> Tuple[float, List[Dict[str, str]]]:
    if isinstance(required_skills, str):
        try:
            required_skills = json.loads(required_skills)
        except Exception:
            required_skills = {}
    if isinstance(student_skills, str):
        try:
            student_skills = json.loads(student_skills)
        except Exception:
            student_skills = {}

    if not required_skills:
        return 100.0, []

    total_weight = 0.0
    earned_weight = 0.0
    gaps: List[Dict[str, str]] = []

    for skill, required_tier in required_skills.items():
        required_rank = _TIER_RANK.get(str(required_tier).upper(), 1)
        total_weight += required_rank
        student_tier = student_skills.get(skill) or student_skills.get(skill.upper())
        student_rank = _TIER_RANK.get(str(student_tier).upper(), 0) if student_tier else 0
        earned_weight += min(student_rank, required_rank)

        if student_rank < required_rank:
            gaps.append({
                'skill': skill,
                'required_tier': str(required_tier).upper(),
                'current_tier': str(student_tier).upper() if student_tier else 'UNVERIFIED',
            })

    match_pct = (earned_weight / total_weight * 100.0) if total_weight else 100.0
    return round(match_pct, 1), gaps


def recommend_courses_for_gaps(gaps: List[Dict[str, str]]) -> List[Dict[str, str]]:
    seen = set()
    recs: List[Dict[str, str]] = []
    for gap in gaps:
        skill_key = gap['skill'].upper()
        for course in _COURSE_CATALOG.get(skill_key, _DEFAULT_COURSES):
            key = (skill_key, course['name'])
            if key not in seen:
                seen.add(key)
                recs.append({**course, 'for_skill': gap['skill']})
    return recs


def predict_role_landing(student: Dict[str, Any], job: Dict[str, Any]) -> JobMatchResponse:
    """Full Role Landing Probability Engine with course recommendations."""
    eligible, reasons = _eligibility(student, job)
    match_pct, gaps = _skill_match(
        student.get('verified_skill_matrix') or {}, job.get('required_skill_matrix') or {}
    )
    courses = recommend_courses_for_gaps(gaps)

    return JobMatchResponse(
        job_id=str(job.get('id')),
        job_title=job.get('title', ''),
        company_id=str(job.get('company_id', '')),
        match_percentage=match_pct,
        eligible=eligible,
        eligibility_reasons=reasons,
        gap_areas=gaps,
        recommended_courses=courses,
    )
