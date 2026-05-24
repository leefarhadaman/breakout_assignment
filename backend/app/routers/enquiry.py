"""
Enquiry router — all five required endpoints.
"""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Enquiry, EnquiryEvent, FollowUp
from app.schemas import (
    EnquiryCreate,
    EnquiryCreatedResponse,
    EnquiryHistoryResponse,
    EscalateRequest,
    EscalateResponse,
    FollowUpCreate,
    FollowUpResponse,
)
from app.worker import process_enquiry
from app.logger import get_logger

logger = get_logger(__name__)

router = APIRouter(prefix="/enquiry", tags=["Enquiry"])

VALID_CHANNELS = {"whatsapp", "email", "call"}


def _now() -> datetime:
    return datetime.now(timezone.utc)


# ── POST /enquiry ─────────────────────────────────────────────────────────────

@router.post(
    "",
    response_model=EnquiryCreatedResponse,
    status_code=status.HTTP_202_ACCEPTED,
    summary="Create a new inbound customer enquiry",
    description=(
        "Accepts a customer enquiry and returns a job ID immediately. "
        "SOP matching runs asynchronously in the background — poll "
        "`GET /enquiry/{id}/history` to see the result."
    ),
)
def create_enquiry(
    payload: EnquiryCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    if payload.channel not in VALID_CHANNELS:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"channel must be one of: {', '.join(VALID_CHANNELS)}",
        )

    enquiry = Enquiry(
        customer_name=payload.customer_name,
        channel=payload.channel,
        message=payload.message,
        status="pending",
    )
    db.add(enquiry)
    db.flush()  # get the generated ID before commit

    db.add(EnquiryEvent(
        enquiry_id=enquiry.id,
        event_type="created",
        description=f"Enquiry received via {payload.channel}",
    ))
    db.commit()
    db.refresh(enquiry)

    logger.info(
        "enquiry_created",
        extra={
            "enquiry_id": enquiry.id,
            "channel": enquiry.channel,
            "customer": enquiry.customer_name,
        },
    )

    # Hand off to background worker — response returns immediately
    background_tasks.add_task(process_enquiry, enquiry.id, db)

    return EnquiryCreatedResponse(
        job_id=enquiry.id,
        status=enquiry.status,
        message="Enquiry received. Processing started in the background.",
    )


# ── POST /enquiry/{id}/follow-up ──────────────────────────────────────────────

@router.post(
    "/{enquiry_id}/follow-up",
    response_model=FollowUpResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Schedule a follow-up for an open enquiry",
    description="Schedules a follow-up message to be sent after a given delay in minutes.",
)
def schedule_follow_up(
    enquiry_id: str,
    payload: FollowUpCreate,
    db: Session = Depends(get_db),
):
    enquiry = _get_enquiry_or_404(enquiry_id, db)

    if enquiry.status == "escalated":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot schedule a follow-up on an escalated enquiry.",
        )

    scheduled_at = _now() + timedelta(minutes=payload.delay_minutes)

    follow_up = FollowUp(
        enquiry_id=enquiry_id,
        delay_minutes=payload.delay_minutes,
        message_template=payload.message_template,
        scheduled_at=scheduled_at,
        status="scheduled",
    )
    db.add(follow_up)

    db.add(EnquiryEvent(
        enquiry_id=enquiry_id,
        event_type="follow_up_scheduled",
        description=f"Follow-up scheduled in {payload.delay_minutes} minute(s) at {scheduled_at.isoformat()}",
    ))
    db.commit()
    db.refresh(follow_up)

    logger.info(
        "follow_up_scheduled",
        extra={"enquiry_id": enquiry_id, "follow_up_id": follow_up.id, "delay_minutes": payload.delay_minutes},
    )

    return follow_up


# ── POST /enquiry/{id}/escalate ───────────────────────────────────────────────

@router.post(
    "/{enquiry_id}/escalate",
    response_model=EscalateResponse,
    summary="Escalate an enquiry to a human agent",
    description="Marks the enquiry as escalated and records the reason provided.",
)
def escalate_enquiry(
    enquiry_id: str,
    payload: EscalateRequest,
    db: Session = Depends(get_db),
):
    enquiry = _get_enquiry_or_404(enquiry_id, db)

    if enquiry.status == "escalated":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Enquiry is already escalated.",
        )

    enquiry.status = "escalated"
    enquiry.escalation_reason = payload.reason
    enquiry.updated_at = _now()

    db.add(EnquiryEvent(
        enquiry_id=enquiry_id,
        event_type="escalated",
        description=f"Manually escalated. Reason: {payload.reason}",
    ))
    db.commit()
    db.refresh(enquiry)

    logger.info(
        "escalation_triggered",
        extra={"enquiry_id": enquiry_id, "reason": payload.reason, "trigger": "manual"},
    )

    return enquiry


# ── GET /enquiry/{id}/history ─────────────────────────────────────────────────

@router.get(
    "/{enquiry_id}/history",
    response_model=EnquiryHistoryResponse,
    summary="Get full conversation history and status timeline",
    description=(
        "Returns the enquiry details, the full chronological event timeline, "
        "and all scheduled follow-ups."
    ),
)
def get_history(
    enquiry_id: str,
    db: Session = Depends(get_db),
):
    enquiry = _get_enquiry_or_404(enquiry_id, db)

    return EnquiryHistoryResponse(
        id=enquiry.id,
        customer_name=enquiry.customer_name,
        channel=enquiry.channel,
        message=enquiry.message,
        status=enquiry.status,
        matched_sop=enquiry.matched_sop,
        suggested_response=enquiry.suggested_response,
        escalation_reason=enquiry.escalation_reason,
        created_at=enquiry.created_at,
        updated_at=enquiry.updated_at,
        timeline=[
            {"id": e.id, "event_type": e.event_type, "description": e.description, "created_at": e.created_at}
            for e in enquiry.events
        ],
        follow_ups=[
            {
                "id": f.id,
                "delay_minutes": f.delay_minutes,
                "message_template": f.message_template,
                "scheduled_at": f.scheduled_at,
                "status": f.status,
                "created_at": f.created_at,
            }
            for f in enquiry.follow_ups
        ],
    )


# ── Helper ────────────────────────────────────────────────────────────────────

def _get_enquiry_or_404(enquiry_id: str, db: Session) -> Enquiry:
    enquiry = db.query(Enquiry).filter(Enquiry.id == enquiry_id).first()
    if not enquiry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Enquiry '{enquiry_id}' not found.",
        )
    return enquiry
