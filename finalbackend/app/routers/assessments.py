import json
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.database import get_db_connection
from app.engine.code_evaluator import SAMPLE_CHALLENGES, run_code_safe
from app.engine.integrity_calculator import calculate_integrity, compute_integrity
from app.engine.question_bank import QUESTIONS_DB, SKILL_TESTS_METADATA
from app.engine.skill_verifier import evaluate_quiz_submission
from app.models.schemas import (
    AssessmentAttemptResponse,
    AssessmentCreate,
    AssessmentQuestion,
    AssessmentResponse,
    AttemptStatus,
    CodeChallengeResponse,
    CodeRunRequest,
    CodeRunResponse,
    IntegrityResult,
    Phase1Submission,
    Phase2Submission,
    ProctoringTelemetry,
    QuizResultResponse,
    QuizSubmission,
    SkillTestSummary,
    TwoPhaseSubmitRequest,
)

router = APIRouter()


# ---------------------------------------------------------------------------
# Skill Tests & Quiz Engine (MCQ verification)
# ---------------------------------------------------------------------------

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
                user_score=90 if verified_tier in ("EXPERT", "ADVANCED") else (75 if verified_tier == "INTERMEDIATE" else (60 if verified_tier == "BEGINNER" else None))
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


# ---------------------------------------------------------------------------
# Coding Challenges & Sandbox
# ---------------------------------------------------------------------------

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


# ---------------------------------------------------------------------------
# Assessment Catalog & Structured Lifecycle (backend2)
# ---------------------------------------------------------------------------

@router.get("/", response_model=List[AssessmentResponse])
async def list_assessments(current_user: CurrentUser = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM assessments ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return [
        AssessmentResponse(
            id=r["id"],
            title=r["title"],
            skill_tag=r["skill_tag"],
            phase1_duration_mins=r["phase1_duration_mins"],
            phase2_duration_mins=r["phase2_duration_mins"],
            questions=json.loads(r["questions"]) if r["questions"] else [],
            test_cases=json.loads(r["test_cases"]) if r["test_cases"] else [],
            created_at=r["created_at"],
        ) for r in rows
    ]


@router.post("/", response_model=AssessmentResponse, status_code=status.HTTP_201_CREATED)
async def create_assessment(
    assessment: AssessmentCreate,
    current_user: CurrentUser = Depends(require_roles("TPO", "ACADEMICIAN"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    assessment_id = f"asm-{uuid.uuid4().hex[:8]}"
    now = datetime.now(timezone.utc).isoformat()

    cursor.execute(
        """INSERT INTO assessments 
        (id, title, skill_tag, phase1_duration_mins, phase2_duration_mins, questions, test_cases, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            assessment_id,
            assessment.title,
            assessment.skill_tag,
            assessment.phase1_duration_mins,
            assessment.phase2_duration_mins,
            json.dumps(assessment.questions),
            json.dumps(assessment.test_cases),
            now
        )
    )
    conn.commit()
    conn.close()

    return AssessmentResponse(
        id=assessment_id,
        title=assessment.title,
        skill_tag=assessment.skill_tag,
        phase1_duration_mins=assessment.phase1_duration_mins,
        phase2_duration_mins=assessment.phase2_duration_mins,
        questions=assessment.questions,
        test_cases=assessment.test_cases,
        created_at=now
    )


@router.post("/{assessment_id}/start", response_model=AssessmentAttemptResponse)
async def start_attempt(
    assessment_id: str,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM assessment_attempts WHERE assessment_id = ? AND student_id = ?",
        (assessment_id, current_user.id)
    )
    existing = cursor.fetchone()
    if existing:
        conn.close()
        return AssessmentAttemptResponse(
            id=existing["id"],
            student_id=existing["student_id"],
            assessment_id=existing["assessment_id"],
            status=existing["status"],
            phase1_pseudocode=existing["phase1_pseudocode"],
            phase1_submitted_at=existing["phase1_submitted_at"],
            phase2_code=existing["phase2_code"],
            execution_telemetry=json.loads(existing["execution_telemetry"]) if existing["execution_telemetry"] else {},
            proctoring_logs=json.loads(existing["proctoring_logs"]) if existing["proctoring_logs"] else {},
            cheating_probability=existing["cheating_probability"],
            integrity_index=existing["integrity_index"],
            created_at=existing["created_at"]
        )

    attempt_id = f"att-{uuid.uuid4().hex[:10]}"
    now = datetime.now(timezone.utc).isoformat()

    cursor.execute(
        """INSERT INTO assessment_attempts 
        (id, student_id, assessment_id, status, cheating_probability, integrity_index, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (attempt_id, current_user.id, assessment_id, "PHASE1_IN_PROGRESS", 0.0, 100.0, now)
    )
    conn.commit()
    conn.close()

    return AssessmentAttemptResponse(
        id=attempt_id,
        student_id=current_user.id,
        assessment_id=assessment_id,
        status=AttemptStatus.PHASE1_IN_PROGRESS,
        phase1_pseudocode=None,
        phase1_submitted_at=None,
        phase2_code=None,
        execution_telemetry={},
        proctoring_logs={},
        cheating_probability=0.0,
        integrity_index=100.0,
        created_at=now
    )


@router.post("/attempts/{attempt_id}/phase1", response_model=AssessmentAttemptResponse)
async def submit_phase1(
    attempt_id: str,
    submission: Phase1Submission,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM assessment_attempts WHERE id = ?", (attempt_id,))
    attempt = cursor.fetchone()
    if not attempt:
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attempt not found.")
    if attempt["student_id"] != current_user.id:
        conn.close()
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your attempt.")
    if attempt["status"] not in ("PHASE1_IN_PROGRESS",):
        conn.close()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Attempt is in state {attempt['status']}.")

    pseudocode_blob = (
        f"APPROACH:\n{submission.approach}\n\nCOMPLEXITY: time={submission.time_complexity}, "
        f"space={submission.space_complexity}\n\nPSEUDOCODE:\n{submission.pseudocode}"
    )
    now = datetime.now(timezone.utc).isoformat()
    new_status = "FLAGGED" if submission.submitted_late else "PHASE1_SUBMITTED"

    cursor.execute(
        """UPDATE assessment_attempts SET 
        phase1_pseudocode = ?, phase1_submitted_at = ?, status = ?
        WHERE id = ?""",
        (pseudocode_blob, now, new_status, attempt_id)
    )
    conn.commit()
    cursor.execute("SELECT * FROM assessment_attempts WHERE id = ?", (attempt_id,))
    updated = cursor.fetchone()
    conn.close()

    return AssessmentAttemptResponse(
        id=updated["id"],
        student_id=updated["student_id"],
        assessment_id=updated["assessment_id"],
        status=updated["status"],
        phase1_pseudocode=updated["phase1_pseudocode"],
        phase1_submitted_at=updated["phase1_submitted_at"],
        phase2_code=updated["phase2_code"],
        execution_telemetry=json.loads(updated["execution_telemetry"]) if updated["execution_telemetry"] else {},
        proctoring_logs=json.loads(updated["proctoring_logs"]) if updated["proctoring_logs"] else {},
        cheating_probability=updated["cheating_probability"],
        integrity_index=updated["integrity_index"],
        created_at=updated["created_at"]
    )


@router.post("/attempts/{attempt_id}/phase2", response_model=AssessmentAttemptResponse)
async def submit_phase2(
    attempt_id: str,
    submission: Phase2Submission,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM assessment_attempts WHERE id = ?", (attempt_id,))
    attempt = cursor.fetchone()
    if not attempt:
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attempt not found.")
    if attempt["student_id"] != current_user.id:
        conn.close()
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your attempt.")
    if attempt["status"] != "PHASE1_SUBMITTED":
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Phase 1 must be submitted before the code editor unlocks for Phase 2.",
        )

    telemetry = {
        "language": submission.language,
        "execution_time_ms": submission.execution_time_ms,
        "memory_kb": submission.memory_kb,
        "test_cases_passed": submission.test_cases_passed,
        "test_cases_total": submission.test_cases_total,
    }
    cursor.execute(
        """UPDATE assessment_attempts SET 
        phase2_code = ?, execution_telemetry = ?, status = ?
        WHERE id = ?""",
        (submission.code, json.dumps(telemetry), "SUBMITTED", attempt_id)
    )
    conn.commit()
    cursor.execute("SELECT * FROM assessment_attempts WHERE id = ?", (attempt_id,))
    updated = cursor.fetchone()
    conn.close()

    return AssessmentAttemptResponse(
        id=updated["id"],
        student_id=updated["student_id"],
        assessment_id=updated["assessment_id"],
        status=updated["status"],
        phase1_pseudocode=updated["phase1_pseudocode"],
        phase1_submitted_at=updated["phase1_submitted_at"],
        phase2_code=updated["phase2_code"],
        execution_telemetry=json.loads(updated["execution_telemetry"]) if updated["execution_telemetry"] else {},
        proctoring_logs=json.loads(updated["proctoring_logs"]) if updated["proctoring_logs"] else {},
        cheating_probability=updated["cheating_probability"],
        integrity_index=updated["integrity_index"],
        created_at=updated["created_at"]
    )


@router.post("/attempts/{attempt_id}/proctoring")
async def submit_proctoring(
    attempt_id: str,
    telemetry: ProctoringTelemetry,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM assessment_attempts WHERE id = ?", (attempt_id,))
    attempt = cursor.fetchone()
    if not attempt:
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attempt not found.")
    if attempt["student_id"] != current_user.id:
        conn.close()
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your attempt.")

    result = compute_integrity(telemetry)

    new_status = attempt["status"]
    if telemetry.tab_switch_count >= 3 or result.s_auto >= 100:
        new_status = "AUTO_SUBMITTED"
    elif result.cheating_probability >= 75:
        new_status = "FLAGGED"

    cursor.execute(
        """UPDATE assessment_attempts SET 
        proctoring_logs = ?, cheating_probability = ?, integrity_index = ?, status = ?
        WHERE id = ?""",
        (json.dumps(telemetry.model_dump()), result.cheating_probability, result.integrity_index, new_status, attempt_id)
    )
    conn.commit()
    conn.close()

    return result


@router.get("/attempts/{attempt_id}", response_model=AssessmentAttemptResponse)
async def get_attempt(attempt_id: str, current_user: CurrentUser = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM assessment_attempts WHERE id = ?", (attempt_id,))
    attempt = cursor.fetchone()
    conn.close()

    if not attempt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attempt not found.")
    if current_user.role == "STUDENT" and attempt["student_id"] != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your attempt.")

    return AssessmentAttemptResponse(
        id=attempt["id"],
        student_id=attempt["student_id"],
        assessment_id=attempt["assessment_id"],
        status=attempt["status"],
        phase1_pseudocode=attempt["phase1_pseudocode"],
        phase1_submitted_at=attempt["phase1_submitted_at"],
        phase2_code=attempt["phase2_code"],
        execution_telemetry=json.loads(attempt["execution_telemetry"]) if attempt["execution_telemetry"] else {},
        proctoring_logs=json.loads(attempt["proctoring_logs"]) if attempt["proctoring_logs"] else {},
        cheating_probability=attempt["cheating_probability"],
        integrity_index=attempt["integrity_index"],
        created_at=attempt["created_at"]
    )
