"""
SQLAlchemy ORM models for the Closira enquiry pipeline.

Schema design decisions:
- Enquiry is the core entity; all other tables reference it.
- EnquiryEvent is an append-only timeline log — never updated, only inserted.
  This gives a full audit trail and makes the history endpoint trivial.
- FollowUp is a separate table so multiple follow-ups per enquiry are supported.
- Tenant-awareness is stubbed via a `tenant_id` column on Enquiry.
  In production this would be a FK to a tenants table and every query
  would be scoped by tenant_id.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Integer
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


class Enquiry(Base):
    __tablename__ = "enquiries"

    id = Column(String, primary_key=True, default=_uuid)
    tenant_id = Column(String, nullable=False, default="default_tenant")  # stub
    customer_name = Column(String(255), nullable=False)
    channel = Column(String(50), nullable=False)   # whatsapp | email | call
    message = Column(Text, nullable=False)
    status = Column(String(50), nullable=False, default="pending")
    # pending → processing → open | escalated
    matched_sop = Column(String(100), nullable=True)
    suggested_response = Column(Text, nullable=True)
    escalation_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    events = relationship("EnquiryEvent", back_populates="enquiry", order_by="EnquiryEvent.created_at")
    follow_ups = relationship("FollowUp", back_populates="enquiry")


class EnquiryEvent(Base):
    """Append-only timeline of status changes and notable events."""
    __tablename__ = "enquiry_events"

    id = Column(String, primary_key=True, default=_uuid)
    enquiry_id = Column(String, ForeignKey("enquiries.id"), nullable=False)
    event_type = Column(String(100), nullable=False)  # e.g. "created", "sop_matched", "escalated"
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    enquiry = relationship("Enquiry", back_populates="events")


class FollowUp(Base):
    """Append-only timeline of status changes and notable events."""
    __tablename__ = "follow_ups"

    id = Column(String, primary_key=True, default=_uuid)
    enquiry_id = Column(String, ForeignKey("enquiries.id"), nullable=False)
    delay_minutes = Column(Integer, nullable=False)
    message_template = Column(Text, nullable=True)
    scheduled_at = Column(DateTime, nullable=False)
    status = Column(String(50), nullable=False, default="scheduled")  # scheduled | sent | cancelled
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    enquiry = relationship("Enquiry", back_populates="follow_ups")
