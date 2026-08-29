import hashlib
from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import CurrentUser, get_current_user, require_roles
from app.db.supabase_client import get_user_client
from app.models.schemas import NOCDecision, NOCRequestCreate, NOCRequestResponse, NOCStatus

router = APIRouter()


@router.get("/", response_model=List[NOCRequestResponse])
async def list_noc_requests(
    status_filter: NOCStatus | None = None, current_user: CurrentUser = Depends(get_current_user)
):
    """Students see only their own requests (RLS-enforced); TPO sees all."""
    client = get_user_client(current_user.access_token)
    query = client.table("noc_requests").select("*")
    if current_user.role == "STUDENT":
        query = query.eq("student_id", current_user.id)
    if status_filter:
        query = query.eq("status", status_filter.value)
    resp = query.order("created_at", desc=True).execute()
    return [NOCRequestResponse(**row) for row in (resp.data or [])]


@router.post("/", response_model=NOCRequestResponse, status_code=status.HTTP_201_CREATED)
async def create_noc_request(payload: NOCRequestCreate, current_user: CurrentUser = Depends(require_roles("STUDENT"))):
    client = get_user_client(current_user.access_token)
    row = payload.model_dump()
    row["student_id"] = current_user.id
    row["status"] = NOCStatus.PENDING.value
    resp = client.table("noc_requests").insert(row).execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not create NOC request.")
    return NOCRequestResponse(**resp.data[0])


@router.put("/{request_id}/decision", response_model=NOCRequestResponse)
async def decide_noc_request(
    request_id: str, decision: NOCDecision, current_user: CurrentUser = Depends(require_roles("TPO"))
):
    """
    One-click review, digital sign, and approve/reject (spec: Automated NOC
    Workflow). The 'digital signature' is a verifiable hash of
    (request_id + approver_id + decision + timestamp) — swap for a real PKI
    signature / e-sign provider when one is wired up.
    """
    client = get_user_client(current_user.access_token)
    timestamp = datetime.now(timezone.utc).isoformat()

    signature_hash = None
    if decision.status == NOCStatus.APPROVED:
        raw = f"{request_id}:{current_user.id}:{decision.status.value}:{timestamp}".encode()
        signature_hash = hashlib.sha256(raw).hexdigest()

    update = {
        "status": decision.status.value,
        "approved_by": current_user.id,
        "digital_signature_hash": signature_hash,
        "updated_at": timestamp,
    }
    resp = client.table("noc_requests").update(update).eq("id", request_id).execute()
    if not resp.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="NOC request not found.")
    return NOCRequestResponse(**resp.data[0])
