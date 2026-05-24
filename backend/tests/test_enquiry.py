"""
Tests for all enquiry endpoints:
  POST /enquiry
  POST /enquiry/{id}/follow-up
  POST /enquiry/{id}/escalate
  GET  /enquiry/{id}/history
"""

import pytest


# ── Helpers ───────────────────────────────────────────────────────────────────

def create_enquiry(client, channel="whatsapp", message="I need help with my booking"):
    return client.post("/enquiry", json={
        "customer_name": "Test User",
        "channel": channel,
        "message": message,
    })


# ── POST /enquiry ─────────────────────────────────────────────────────────────

class TestCreateEnquiry:
    def test_returns_202_with_job_id(self, client):
        resp = create_enquiry(client)
        assert resp.status_code == 202
        data = resp.json()
        assert "job_id" in data
        assert data["status"] == "pending"

    def test_whatsapp_channel(self, client):
        resp = create_enquiry(client, channel="whatsapp")
        assert resp.status_code == 202

    def test_email_channel(self, client):
        resp = create_enquiry(client, channel="email")
        assert resp.status_code == 202

    def test_call_channel(self, client):
        resp = create_enquiry(client, channel="call")
        assert resp.status_code == 202

    def test_invalid_channel_returns_422(self, client):
        resp = client.post("/enquiry", json={
            "customer_name": "Test",
            "channel": "telegram",
            "message": "Hello",
        })
        assert resp.status_code == 422

    def test_missing_customer_name_returns_422(self, client):
        resp = client.post("/enquiry", json={
            "channel": "email",
            "message": "Hello",
        })
        assert resp.status_code == 422

    def test_empty_message_returns_422(self, client):
        resp = client.post("/enquiry", json={
            "customer_name": "Test",
            "channel": "email",
            "message": "",
        })
        assert resp.status_code == 422

    def test_missing_message_returns_422(self, client):
        resp = client.post("/enquiry", json={
            "customer_name": "Test",
            "channel": "email",
        })
        assert resp.status_code == 422


# ── POST /enquiry/{id}/follow-up ──────────────────────────────────────────────

class TestFollowUp:
    def test_schedule_follow_up_returns_201(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        resp = client.post(f"/enquiry/{enquiry_id}/follow-up", json={
            "delay_minutes": 30,
            "message_template": "Hi, just following up!",
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["enquiry_id"] == enquiry_id
        assert data["delay_minutes"] == 30
        assert data["status"] == "scheduled"

    def test_follow_up_without_template(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        resp = client.post(f"/enquiry/{enquiry_id}/follow-up", json={"delay_minutes": 60})
        assert resp.status_code == 201
        assert resp.json()["message_template"] is None

    def test_follow_up_on_nonexistent_enquiry_returns_404(self, client):
        resp = client.post("/enquiry/nonexistent-id/follow-up", json={"delay_minutes": 10})
        assert resp.status_code == 404

    def test_follow_up_delay_must_be_positive(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        resp = client.post(f"/enquiry/{enquiry_id}/follow-up", json={"delay_minutes": 0})
        assert resp.status_code == 422

    def test_follow_up_on_escalated_enquiry_returns_409(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        # Escalate first
        client.post(f"/enquiry/{enquiry_id}/escalate", json={"reason": "Test escalation"})
        resp = client.post(f"/enquiry/{enquiry_id}/follow-up", json={"delay_minutes": 10})
        assert resp.status_code == 409


# ── POST /enquiry/{id}/escalate ───────────────────────────────────────────────

class TestEscalate:
    def test_escalate_returns_200(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        resp = client.post(f"/enquiry/{enquiry_id}/escalate", json={
            "reason": "Customer is very upset and requesting a manager."
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "escalated"
        assert "manager" in data["escalation_reason"]

    def test_escalate_nonexistent_enquiry_returns_404(self, client):
        resp = client.post("/enquiry/bad-id/escalate", json={"reason": "test"})
        assert resp.status_code == 404

    def test_escalate_already_escalated_returns_409(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        client.post(f"/enquiry/{enquiry_id}/escalate", json={"reason": "First escalation"})
        resp = client.post(f"/enquiry/{enquiry_id}/escalate", json={"reason": "Second escalation"})
        assert resp.status_code == 409

    def test_escalate_missing_reason_returns_422(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        resp = client.post(f"/enquiry/{enquiry_id}/escalate", json={})
        assert resp.status_code == 422


# ── GET /enquiry/{id}/history ─────────────────────────────────────────────────

class TestHistory:
    def test_history_returns_enquiry_details(self, client):
        enquiry_id = create_enquiry(client, message="I want to book an appointment").json()["job_id"]
        resp = client.get(f"/enquiry/{enquiry_id}/history")
        assert resp.status_code == 200
        data = resp.json()
        assert data["id"] == enquiry_id
        assert data["customer_name"] == "Test User"
        assert data["channel"] == "whatsapp"
        assert "timeline" in data
        assert "follow_ups" in data

    def test_history_has_created_event(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        resp = client.get(f"/enquiry/{enquiry_id}/history")
        timeline = resp.json()["timeline"]
        event_types = [e["event_type"] for e in timeline]
        assert "created" in event_types

    def test_history_includes_follow_ups(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        client.post(f"/enquiry/{enquiry_id}/follow-up", json={"delay_minutes": 15})
        resp = client.get(f"/enquiry/{enquiry_id}/history")
        assert len(resp.json()["follow_ups"]) == 1

    def test_history_includes_escalation_event(self, client):
        enquiry_id = create_enquiry(client).json()["job_id"]
        client.post(f"/enquiry/{enquiry_id}/escalate", json={"reason": "Needs manager"})
        resp = client.get(f"/enquiry/{enquiry_id}/history")
        data = resp.json()
        assert data["status"] == "escalated"
        event_types = [e["event_type"] for e in data["timeline"]]
        assert "escalated" in event_types

    def test_history_nonexistent_enquiry_returns_404(self, client):
        resp = client.get("/enquiry/does-not-exist/history")
        assert resp.status_code == 404


# ── SOP matching (via background task in test client) ─────────────────────────

class TestSOPMatching:
    def test_pricing_sop_matched(self, client):
        enquiry_id = create_enquiry(
            client, message="What is the pricing for your premium plan?"
        ).json()["job_id"]
        resp = client.get(f"/enquiry/{enquiry_id}/history")
        data = resp.json()
        # Background task runs synchronously in TestClient
        assert data["matched_sop"] == "pricing_question"
        assert data["suggested_response"] is not None
        assert data["status"] == "open"

    def test_booking_sop_matched(self, client):
        enquiry_id = create_enquiry(
            client, message="I'd like to book an appointment for next week"
        ).json()["job_id"]
        resp = client.get(f"/enquiry/{enquiry_id}/history")
        data = resp.json()
        assert data["matched_sop"] == "booking_enquiry"

    def test_complaint_sop_matched(self, client):
        enquiry_id = create_enquiry(
            client, message="I am very unhappy with the service, this is a complaint"
        ).json()["job_id"]
        resp = client.get(f"/enquiry/{enquiry_id}/history")
        data = resp.json()
        assert data["matched_sop"] == "complaint"

    def test_no_sop_match_auto_escalates(self, client):
        enquiry_id = create_enquiry(
            client, message="xyzzy frobnicator quux"  # gibberish — no keywords
        ).json()["job_id"]
        resp = client.get(f"/enquiry/{enquiry_id}/history")
        data = resp.json()
        assert data["status"] == "escalated"
        assert data["matched_sop"] is None
        event_types = [e["event_type"] for e in data["timeline"]]
        assert "auto_escalated" in event_types
