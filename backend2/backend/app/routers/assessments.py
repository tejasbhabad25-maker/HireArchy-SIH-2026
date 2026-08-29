from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.supabase_client import get_user_client
from app.engine.integrity_calculator import compute_integrity
from app.models.schemas import (
    AssessmentAttemptResponse,
    AssessmentCreate,
    AssessmentResponse,
    Phase1Submission,
    Phase2Submission,
    ProctoringTelemetry,
)

router = APIRouter()


def _get_attempt_or_404(client, attempt_id: str) -> dict:
    resp = client.table("assessment_attempts").select("*").eq("id", attempt_id).single().execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attempt not found.")
    return resp.data


# ---------------------------------------------------------------------------
# Assessment catalog
# ---------------------------------------------------------------------------
@router.get("/", response_model=List[AssessmentResponse])
async def list_assessments(current_user: CurrentUser = Depends(get_current_user)):
    client = get_user_client(current_user.access_token)
    resp = client.table("assessments").select("*").execute()
    return [AssessmentResponse(**row) for row in (resp.data or [])]


@router.post("/", response_model=AssessmentResponse, status_code=status.HTTP_201_CREATED)
async def create_assessment(
    assessment: AssessmentCreate, current_user: CurrentUser = Depends(require_roles("TPO", "ACADEMICIAN"))
):
    client = get_user_client(current_user.access_token)
    resp = client.table("assessments").insert(assessment.model_dump()).execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not create assessment.")
    return AssessmentResponse(**resp.data[0])


# ---------------------------------------------------------------------------
# Attempt lifecycle: start -> phase1 (locked editor) -> phase2 (unlocked) -> proctoring
# ---------------------------------------------------------------------------
@router.post("/{assessment_id}/start", response_model=AssessmentAttemptResponse)
async def start_attempt(assessment_id: str, current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    client = get_user_client(current_user.access_token)

    existing = (
        client.table("assessment_attempts")
        .select("*")
        .eq("assessment_id", assessment_id)
        .eq("student_id", current_user.id)
        .execute()
    )
    if existing.data:
        return AssessmentAttemptResponse(**existing.data[0])

    row = {
        "student_id": current_user.id,
        "assessment_id": assessment_id,
        "status": "PHASE1_IN_PROGRESS",
        "cheating_probability": 0,
        "integrity_index": 100,
    }
    resp = client.table("assessment_attempts").insert(row).execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not start attempt.")
    return AssessmentAttemptResponse(**resp.data[0])


@router.post("/attempts/{attempt_id}/phase1", response_model=AssessmentAttemptResponse)
async def submit_phase1(
    attempt_id: str, submission: Phase1Submission, current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    """
    Code editor is LOCKED during Phase 1 by convention on the frontend; the
    backend enforces the state machine: phase2 can never be submitted before
    phase1 is recorded as submitted for this attempt.
    """
    client = get_user_client(current_user.access_token)
    attempt = _get_attempt_or_404(client, attempt_id)
    if attempt["student_id"] != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your attempt.")
    if attempt["status"] not in ("PHASE1_IN_PROGRESS",):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Attempt is in state {attempt['status']}.")

    pseudocode_blob = (
        f"APPROACH:\n{submission.approach}\n\nCOMPLEXITY: time={submission.time_complexity}, "
        f"space={submission.space_complexity}\n\nPSEUDOCODE:\n{submission.pseudocode}"
    )
    update = {
        "phase1_pseudocode": pseudocode_blob,
        "phase1_submitted_at": datetime.now(timezone.utc).isoformat(),
        "status": "PHASE1_SUBMITTED",
    }
    if submission.submitted_late:
        update["status"] = "FLAGGED"

    resp = client.table("assessment_attempts").update(update).eq("id", attempt_id).execute()
    return AssessmentAttemptResponse(**resp.data[0])


@router.post("/attempts/{attempt_id}/phase2", response_model=AssessmentAttemptResponse)
async def submit_phase2(
    attempt_id: str, submission: Phase2Submission, current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    client = get_user_client(current_user.access_token)
    attempt = _get_attempt_or_404(client, attempt_id)
    if attempt["student_id"] != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your attempt.")
    if attempt["status"] != "PHASE1_SUBMITTED":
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
    update = {
        "phase2_code": submission.code,
        "execution_telemetry": telemetry,
        "status": "SUBMITTED",
    }
    resp = client.table("assessment_attempts").update(update).eq("id", attempt_id).execute()
    return AssessmentAttemptResponse(**resp.data[0])


@router.post("/attempts/{attempt_id}/proctoring")
async def submit_proctoring(
    attempt_id: str, telemetry: ProctoringTelemetry, current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    """
    Runs the Integrity Index / Cheating Probability engine on the submitted
    telemetry and persists the score onto the attempt. 3+ tab-switch strikes
    (or any S_auto trigger) auto-submits the attempt.
    """
    client = get_user_client(current_user.access_token)
    attempt = _get_attempt_or_404(client, attempt_id)
    if attempt["student_id"] != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your attempt.")

    result = compute_integrity(telemetry)

    update = {
        "proctoring_logs": telemetry.model_dump(),
        "cheating_probability": result.cheating_probability,
        "integrity_index": result.integrity_index,
    }
    if telemetry.tab_switch_count >= 3 or result.s_auto >= 100:
        update["status"] = "AUTO_SUBMITTED"
    elif result.cheating_probability >= 75:
        update["status"] = "FLAGGED"

    client.table("assessment_attempts").update(update).eq("id", attempt_id).execute()
    return result


@router.get("/attempts/{attempt_id}", response_model=AssessmentAttemptResponse)
async def get_attempt(attempt_id: str, current_user: CurrentUser = Depends(get_current_user)):
    client = get_user_client(current_user.access_token)
    attempt = _get_attempt_or_404(client, attempt_id)
    if current_user.role == "STUDENT" and attempt["student_id"] != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your attempt.")
    return AssessmentAttemptResponse(**attempt)
