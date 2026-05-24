"""
Pydantic schemas for request validation and response serialisation.
Keeping request/response schemas separate from ORM models avoids tight coupling.
"""

from datetime import datetime
from typing import Optional, List, Annotated
from pydantic import BaseModel, Field


# ── Enquiry ──────────────────────────────────────────────────────────────────

class EnquiryCreate(BaseModel):
    customer_name: str = Field(..., min_length=1, max_length=255)
    channel: str = Field(..., pattern="^(whatsapp|email|call)$")
    message: str = Field(..., min_length=1)

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "customer_name": "Sarah M.",
                    "channel": "whatsapp",
                    "message": "Hi, I'd like to know your pricing for the premium plan.",
                }
            ]
        }
    }


class EnquiryCreatedResponse(BaseModel):
    job_id: str = Field(..., description="Unique ID for the created enquiry / background job")
    status: str
    message: str

    model_config = {"from_attributes": True}


# ── Follow-up ─────────────────────────────────────────────────────────────────

class FollowUpCreate(BaseModel):
    delay_minutes: int = Field(
        ..., ge=1, le=10080,
        description="Minutes from now to send the follow-up (max 7 days = 10080 minutes)",
    )
    message_template: Optional[str] = Field(default=None)

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "delay_minutes": 30,
                    "message_template": "Hi {customer_name}, just following up on your enquiry.",
                }
            ]
        }
    }


class FollowUpResponse(BaseModel):
    id: str
    enquiry_id: str
    delay_minutes: int
    message_template: Optional[str]
    scheduled_at: datetime
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Escalation ────────────────────────────────────────────────────────────────

class EscalateRequest(BaseModel):
    reason: str = Field(..., min_length=1)

    model_config = {
        "json_schema_extra": {
            "examples": [{"reason": "Customer is very upset and requesting a manager."}]
        }
    }


class EscalateResponse(BaseModel):
    id: str
    status: str
    escalation_reason: str
    updated_at: datetime

    model_config = {"from_attributes": True}


# ── History ───────────────────────────────────────────────────────────────────

class EventOut(BaseModel):
    id: str
    event_type: str
    description: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class FollowUpOut(BaseModel):
    id: str
    delay_minutes: int
    message_template: Optional[str]
    scheduled_at: datetime
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class EnquiryHistoryResponse(BaseModel):
    id: str
    customer_name: str
    channel: str
    message: str
    status: str
    matched_sop: Optional[str]
    suggested_response: Optional[str]
    escalation_reason: Optional[str]
    created_at: datetime
    updated_at: datetime
    timeline: List[EventOut]
    follow_ups: List[FollowUpOut]

    model_config = {"from_attributes": True}


# ── Health ────────────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    database: str
    version: str = "1.0.0"
