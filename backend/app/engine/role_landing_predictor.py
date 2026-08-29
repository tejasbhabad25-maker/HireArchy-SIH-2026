import json
from typing import Any, Dict, List, Tuple

TIER_WEIGHTS = {
    "BEGINNER": 1,
    "INTERMEDIATE": 2,
    "EXPERT": 3
}

def calculate_job_match(
    student_attrs: Dict[str, Any],
    job_posting: Dict[str, Any]
) -> Tuple[int, bool, List[str], List[str]]:
    student_cgpa = float(student_attrs.get("cgpa", 0.0) or 0.0)
    student_branch = student_attrs.get("branch", "")
    student_backlogs = int(student_attrs.get("active_backlogs", 0) or 0)
    student_skills = student_attrs.get("verified_skill_matrix", {})
    if isinstance(student_skills, str):
        try:
            student_skills = json.loads(student_skills)
        except Exception:
            student_skills = {}

    min_cgpa = float(job_posting.get("min_cgpa", 0.0) or 0.0)
    max_backlogs = int(job_posting.get("max_backlogs", 0) or 0)
    eligible_branches = job_posting.get("eligible_branches", [])
    if isinstance(eligible_branches, str):
        try:
            eligible_branches = json.loads(eligible_branches)
        except Exception:
            eligible_branches = []

    required_skills = job_posting.get("required_skill_matrix", {})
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
                matching_skills.append(f"{req_skill} ({student_level})")
            else:
                earned_skill_weight += (student_val / req_val) * req_val
                matching_skills.append(f"{req_skill} ({student_level} - required {req_level})")
        else:
            missing_skills.append(f"{req_skill} ({req_level})")

    skill_pct = (earned_skill_weight / total_skill_weight) if total_skill_weight > 0 else 1.0
    base_match = skill_pct * 70.0
    cgpa_bonus = min(30.0, (student_cgpa / 10.0) * 30.0) if is_eligible else 10.0
    match_percentage = int(round(base_match + cgpa_bonus))
    match_percentage = max(15, min(100, match_percentage))

    return (match_percentage, is_eligible, matching_skills, missing_skills)
