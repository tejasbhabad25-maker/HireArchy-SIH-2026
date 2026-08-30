import hashlib
import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.database import get_db_connection
from app.models.schemas import NOCDecision, NOCRequestCreate, NOCRequestResponse, NOCStatus

router = APIRouter()


@router.get("/", response_model=List[NOCRequestResponse])
async def list_noc_requests(
    status_filter: Optional[NOCStatus] = None,
    current_user: CurrentUser = Depends(get_current_user)
):
    conn = get_db_connection()
    cursor = conn.cursor()

    query = """SELECT n.*, p.full_name as student_name, s.branch as student_branch
               FROM noc_requests n
               LEFT JOIN profiles p ON n.student_id = p.id
               LEFT JOIN student_attributes s ON n.student_id = s.student_id"""
    params = []
    where_clauses = []

    if current_user.role == "STUDENT":
        where_clauses.append("n.student_id = ?")
        params.append(current_user.id)

    if status_filter:
        where_clauses.append("n.status = ?")
        params.append(status_filter.value)

    if where_clauses:
        query += " WHERE " + " AND ".join(where_clauses)

    query += " ORDER BY n.created_at DESC"

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    return [
        NOCRequestResponse(
            id=r["id"],
            student_id=r["student_id"],
            student_name=r["student_name"] or "Student Candidate",
            student_branch=r["student_branch"] or "Computer Science",
            company_name=r["company_name"],
            offer_letter_url=r["offer_letter_url"],
            role_title=r["role_title"],
            ctc=r["ctc"],
            status=r["status"],
            approved_by=r["approved_by"],
            digital_signature_hash=r["digital_signature_hash"],
            remarks=r["remarks"],
            created_at=r["created_at"],
            updated_at=r["updated_at"]
        ) for r in rows
    ]


@router.post("/", response_model=NOCRequestResponse, status_code=status.HTTP_201_CREATED)
async def create_noc_request(
    payload: NOCRequestCreate,
    current_user: CurrentUser = Depends(require_roles("STUDENT"))
):
    conn = get_db_connection()
    cursor = conn.cursor()
    noc_id = f"noc-{uuid.uuid4().hex[:8]}"
    now = datetime.now(timezone.utc).isoformat()

    cursor.execute(
        """INSERT INTO noc_requests 
        (id, student_id, company_name, offer_letter_url, role_title, ctc, status, approved_by, digital_signature_hash, remarks, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            noc_id,
            current_user.id,
            payload.company_name,
            payload.offer_letter_url,
            payload.role_title or "Software Engineering Intern",
            payload.ctc or 18.0,
            NOCStatus.PENDING.value,
            None,
            None,
            "Submitted by student, pending TPO digital verification.",
            now,
            now
        )
    )
    conn.commit()

    cursor.execute("SELECT full_name FROM profiles WHERE id = ?", (current_user.id,))
    prof = cursor.fetchone()
    cursor.execute("SELECT branch FROM student_attributes WHERE student_id = ?", (current_user.id,))
    attr = cursor.fetchone()
    conn.close()

    return NOCRequestResponse(
        id=noc_id,
        student_id=current_user.id,
        student_name=prof["full_name"] if prof else current_user.full_name,
        student_branch=attr["branch"] if attr else "Computer Science",
        company_name=payload.company_name,
        offer_letter_url=payload.offer_letter_url,
        role_title=payload.role_title or "Software Engineering Intern",
        ctc=payload.ctc or 18.0,
        status=NOCStatus.PENDING,
        approved_by=None,
        digital_signature_hash=None,
        remarks="Submitted by student, pending TPO digital verification.",
        created_at=now,
        updated_at=now
    )


@router.put("/{request_id}/decide", response_model=NOCRequestResponse)
@router.put("/{request_id}/decision", response_model=NOCRequestResponse)
async def decide_noc_request(
    request_id: str,
    decision: NOCDecision,
    current_user: CurrentUser = Depends(require_roles("TPO", "ACADEMICIAN"))
):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM noc_requests WHERE id = ?", (request_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="NOC request not found")

    now = datetime.now(timezone.utc).isoformat()
    sig_hash = None
    if decision.status == NOCStatus.APPROVED:
        raw = f"{request_id}:{row['student_id']}:{current_user.id}:{now}:HIREARCHY-TPO-SEAL".encode()
        sig_hash = hashlib.sha256(raw).hexdigest()

    remarks = decision.remarks or (
        f"Digitally signed & authorized by {current_user.role} {current_user.full_name}"
        if decision.status == NOCStatus.APPROVED
        else "NOC rejected by placement office."
    )

    cursor.execute(
        """UPDATE noc_requests SET 
        status = ?, approved_by = ?, digital_signature_hash = ?, remarks = ?, updated_at = ?
        WHERE id = ?""",
        (
            decision.status.value,
            current_user.id,
            sig_hash,
            remarks,
            now,
            request_id
        )
    )
    conn.commit()

    cursor.execute(
        """SELECT n.*, p.full_name as student_name, s.branch as student_branch
        FROM noc_requests n
        LEFT JOIN profiles p ON n.student_id = p.id
        LEFT JOIN student_attributes s ON n.student_id = s.student_id
        WHERE n.id = ?""",
        (request_id,)
    )
    updated = cursor.fetchone()
    conn.close()

    return NOCRequestResponse(
        id=updated["id"],
        student_id=updated["student_id"],
        student_name=updated["student_name"] or "Student Candidate",
        student_branch=updated["student_branch"] or "Computer Science",
        company_name=updated["company_name"],
        offer_letter_url=updated["offer_letter_url"],
        role_title=updated["role_title"],
        ctc=updated["ctc"],
        status=updated["status"],
        approved_by=updated["approved_by"],
        digital_signature_hash=updated["digital_signature_hash"],
        remarks=updated["remarks"],
        created_at=updated["created_at"],
        updated_at=updated["updated_at"]
    )
