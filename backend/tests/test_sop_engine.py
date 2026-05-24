"""Unit tests for the SOP matching engine."""

from app.sop_engine import match_sop


def test_pricing_keywords():
    sop, response = match_sop("What is the price for the premium plan?")
    assert sop == "pricing_question"
    assert response is not None


def test_booking_keywords():
    sop, _ = match_sop("I want to book an appointment for tomorrow")
    assert sop == "booking_enquiry"


def test_complaint_keywords():
    sop, _ = match_sop("I am very unhappy and want a refund, this is a complaint")
    assert sop == "complaint"


def test_after_hours_keywords():
    sop, _ = match_sop("Are you available after hours on weekends?")
    assert sop == "after_hours_message"


def test_general_support_keywords():
    sop, _ = match_sop("I need some help and information please")
    assert sop == "general_support"


def test_no_match_returns_none():
    sop, response = match_sop("xyzzy frobnicator quux blorp")
    assert sop is None
    assert response is None


def test_case_insensitive():
    sop, _ = match_sop("WHAT IS THE PRICING FOR YOUR SERVICE?")
    assert sop == "pricing_question"


def test_best_match_wins():
    # "pricing" and "complaint" both present — complaint has more hits
    sop, _ = match_sop("I am unhappy with the pricing, this is a complaint and I want a refund")
    assert sop == "complaint"


def test_response_is_non_empty_string():
    _, response = match_sop("I want to book an appointment")
    assert isinstance(response, str)
    assert len(response) > 0
