import json
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.database import get_db_connection
from app.engine.code_evaluator import SAMPLE_CHALLENGES, run_code_safe
from app.engine.integrity_calculator import calculate_integrity
from app.engine.question_bank import QUESTIONS_DB, SKILL_TESTS_METADATA
from app.engine.skill_verifier import evaluate_quiz_submission
from app.models.schemas import (
    AssessmentQuestion,
    CodeChallengeResponse,
    CodeRunRequest,
    CodeRunResponse,
    IntegrityResult,
    QuizResultResponse,
    QuizSubmission,
    SkillTestSummary,
    TwoPhaseSubmitRequest,
)

router = APIRouter()


@router.get("/skills", response_model=List[SkillTestSummary])
async def list_skill_tests(current_user: Optional[CurrentUser] = Depends(get_current_user)):
    user_skills = {}
    if current_user and current_user.role == "STUDENT":
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT verified_skill_matrix FROM student_attributes WHERE student_id = ?", (current_user.id,))
        row = cursor.fetchone()
        conn.close()
        if row and row["verified_skill_matrix"]:
            try:
                user_skills = json.loads(row["verified_skill_matrix"])
            except Exception:
                user_skills = {}

    results = []
    for test in SKILL_TESTS_METADATA:
        tag = test["skill_tag"]
        verified_tier = user_skills.get(tag.upper(), user_skills.get(tag, None))
        results.append(
            SkillTestSummary(
                id=test["id"],
                title=test["title"],
                skill_tag=test["skill_tag"],
                category=test["category"],
                description=test["description"],
                icon=test["icon"],
                color=test["color"],
                duration_mins=test["duration_mins"],
                questions_count=test["questions_count"],
                user_verified_level=verified_tier,
                user_score=90 if verified_tier == "EXPERT" else (75 if verified_tier == "INTERMEDIATE" else (60 if verified_tier == "BEGINNER" else None))
            )
        )
    return results


@router.get("/{skill_id}/questions", response_model=List[AssessmentQuestion])
async def get_test_questions(
    skill_id: str,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    key = skill_id.lower()
    questions = QUESTIONS_DB.get(key, [])
    if not questions:
        for meta in SKILL_TESTS_METADATA:
            if meta["id"] == key or meta["skill_tag"].lower() == key:
                questions = QUESTIONS_DB.get(meta["id"], [])
                break

    if not questions:
        raise HTTPException(status_code=404, detail=f"Skill test '{skill_id}' not found.")

    # Return questions without disclosing correct answer index
    return [
        AssessmentQuestion(
            id=q["id"],
            question=q["question"],
            options=q["options"],
            difficulty=q.get("difficulty", "Intermediate")
        ) for q in questions
    ]


@router.post("/{skill_id}/submit", response_model=QuizResultResponse)
async def submit_test(
    skill_id: str,
    payload: QuizSubmission,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    try:
        result = evaluate_quiz_submission(
            student_id=current_user.id,
            skill_tag=skill_id,
            answers=payload.answers
        )
        return QuizResultResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/challenges/list")
async def list_challenges():
    return list(SAMPLE_CHALLENGES.values())


@router.get("/challenges/{challenge_id}")
async def get_challenge(challenge_id: str):
    if challenge_id not in SAMPLE_CHALLENGES:
        raise HTTPException(status_code=404, detail="Challenge not found")
    return SAMPLE_CHALLENGES[challenge_id]


@router.post("/challenges/{challenge_id}/run", response_model=CodeRunResponse)
async def run_code(challenge_id: str, payload: CodeRunRequest):
    res = run_code_safe(payload.code)
    return CodeRunResponse(**res)


@router.post("/challenges/{challenge_id}/submit")
async def submit_two_phase_assessment(
    challenge_id: str,
    payload: TwoPhaseSubmitRequest,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    code_res = run_code_safe(payload.phase2_code)
    integ = calculate_integrity(
        tab_switch_count=payload.tab_switch_count,
        blur_count=payload.blur_count,
        time_spent_seconds=payload.time_spent_seconds
    )

    conn = get_db_connection()
    cursor = conn.cursor()
    attempt_id = f"att-{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()

    cursor.execute(
        """INSERT INTO two_phase_attempts 
        (id, student_id, challenge_id, phase1_pseudocode, phase2_code, proctoring_logs, cheating_probability, integrity_index, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            attempt_id,
            current_user.id,
            challenge_id,
            payload.phase1_pseudocode,
            payload.phase2_code,
            json.dumps({"tab_switches": payload.tab_switch_count, "blurs": payload.blur_count}),
            integ["cheating_probability"],
            integ["integrity_index"],
            "EVALUATED" if code_res["success"] else "FAILED_TESTS",
            now
        )
    )
    conn.commit()
    conn.close()

    return {
        "attempt_id": attempt_id,
        "success": code_res["success"],
        "output": code_res["output"],
        "test_cases_passed": code_res["test_cases_passed"],
        "test_cases_total": code_res["test_cases_total"],
        "integrity_index": integ["integrity_index"],
        "cheating_probability": integ["cheating_probability"],
        "verdict": integ["verdict"],
        "message": "Two-phase assessment completed and graded with proctoring audit!"
    }
