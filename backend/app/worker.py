"""
Async background worker for processing inbound enquiries.

Choice: FastAPI BackgroundTasks over Celery
────────────────────────────────────────────
Celery is the right choice when you need:
  - Distributed workers across multiple machines
  - Task retries with exponential back-off
  - Priority queues or rate limiting
  - A broker (Redis/RabbitMQ) you're already running

For this assignment, FastAPI BackgroundTasks is the better fit because:
  - Zero external dependencies (no Redis, no broker to spin up)
  - The task is lightweight (DB read + keyword match + DB write)
  - Runs in the same process, so the DB session is trivially shared
  - A new engineer can `pip install` and run without any infra setup

Trade-off acknowledged: if the workload grew to thousands of concurrent
enquiries, or if tasks needed retries/scheduling, migrating to Celery
(or ARQ for async Python) would be the right next step.
"""

from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models import Enquiry, EnquiryEvent
from app.sop_engine import match_sop
from app.logger import get_logger

logger = get_logger(__name__)


def _now() -> datetime:
    return datetime.now(timezone.utc)


def process_enquiry(enquiry_id: str, db: Session) -> None:
    """
    Background task: match the enquiry message to an SOP and update the record.
    Called by FastAPI BackgroundTasks immediately after the enquiry is created.
    """
    enquiry: Enquiry | None = db.query(Enquiry).filter(Enquiry.id == enquiry_id).first()

    if not enquiry:
        logger.error("process_enquiry: enquiry not found", extra={"enquiry_id": enquiry_id})
        return

    logger.info("task_started", extra={"enquiry_id": enquiry_id, "channel": enquiry.channel})

    try:
        # Update status to show processing has begun
        enquiry.status = "processing"
        enquiry.updated_at = _now()
        db.commit()

        sop_name, suggested_response = match_sop(enquiry.message)

        if sop_name:
            enquiry.matched_sop = sop_name
            enquiry.suggested_response = suggested_response
            enquiry.status = "open"
            enquiry.updated_at = _now()

            db.add(EnquiryEvent(
                enquiry_id=enquiry_id,
                event_type="sop_matched",
                description=f"Matched SOP: {sop_name}",
            ))

            logger.info(
                "sop_matched",
                extra={"enquiry_id": enquiry_id, "sop": sop_name},
            )
        else:
            # No SOP matched — auto-escalate
            enquiry.status = "escalated"
            enquiry.escalation_reason = "No SOP matched the inbound message. Requires human review."
            enquiry.updated_at = _now()

            db.add(EnquiryEvent(
                enquiry_id=enquiry_id,
                event_type="auto_escalated",
                description="No SOP matched. Enquiry auto-escalated for human review.",
            ))

            logger.warning(
                "escalation_triggered",
                extra={"enquiry_id": enquiry_id, "reason": "no_sop_match"},
            )

        db.commit()

        logger.info(
            "task_processed",
            extra={"enquiry_id": enquiry_id, "final_status": enquiry.status},
        )

    except Exception as exc:  # noqa: BLE001
        db.rollback()
        logger.error(
            "task_failed",
            extra={"enquiry_id": enquiry_id, "error": str(exc)},
        )
        # Mark as escalated so it doesn't silently disappear
        try:
            enquiry.status = "escalated"
            enquiry.escalation_reason = f"Processing error: {exc}"
            enquiry.updated_at = _now()
            db.add(EnquiryEvent(
                enquiry_id=enquiry_id,
                event_type="processing_error",
                description=str(exc),
            ))
            db.commit()
        except Exception:  # noqa: BLE001
            db.rollback()
