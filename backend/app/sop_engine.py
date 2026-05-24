"""
SOP (Standard Operating Procedure) matching engine.

Uses simple keyword matching — no AI required.
Each SOP has a name, a set of trigger keywords, and a suggested response template.

Design note: the SOPs dict is intentionally kept in-memory and hardcoded.
In production this would be fetched from a tenant-specific config store so
each business can define their own SOPs without a code deploy.
"""

from typing import Optional, Tuple

SOPS = {
    "booking_enquiry": {
        "keywords": ["book", "booking", "appointment", "schedule", "reserve", "slot", "availability"],
        "response": (
            "Thanks for reaching out! We'd love to help you book an appointment. "
            "Please let us know your preferred date and time, and we'll confirm availability shortly."
        ),
    },
    "pricing_question": {
        "keywords": ["price", "pricing", "cost", "fee", "charge", "rate", "plan", "premium", "subscription", "how much"],
        "response": (
            "Great question! Our pricing depends on the plan that best fits your needs. "
            "I'll have someone from our team send you a detailed breakdown shortly."
        ),
    },
    "complaint": {
        "keywords": ["complaint", "unhappy", "disappointed", "upset", "angry", "issue", "problem", "wrong", "bad", "terrible", "refund"],
        "response": (
            "We're really sorry to hear about your experience. Your feedback matters to us. "
            "A member of our team will reach out within the hour to resolve this for you."
        ),
    },
    "after_hours_message": {
        "keywords": ["after hours", "closed", "weekend", "holiday", "not available", "out of office", "office hours"],
        "response": (
            "Thanks for your message! Our team is currently outside of business hours. "
            "We'll get back to you first thing when we're back. Business hours: Mon–Fri, 9am–6pm."
        ),
    },
    "general_support": {
        "keywords": ["help", "support", "assist", "question", "query", "info", "information", "details", "know more"],
        "response": (
            "Thanks for getting in touch! One of our team members will review your message "
            "and get back to you as soon as possible."
        ),
    },
}


def match_sop(message: str) -> Tuple[Optional[str], Optional[str]]:
    """
    Match a message against the SOP library using keyword scoring.

    Returns (sop_name, suggested_response) or (None, None) if no match.
    Picks the SOP with the most keyword hits to handle messages that
    could match multiple categories.
    """
    message_lower = message.lower()
    best_sop: Optional[str] = None
    best_score = 0

    for sop_name, sop_data in SOPS.items():
        score = sum(1 for kw in sop_data["keywords"] if kw in message_lower)
        if score > best_score:
            best_score = score
            best_sop = sop_name

    if best_sop and best_score > 0:
        return best_sop, SOPS[best_sop]["response"]

    return None, None
