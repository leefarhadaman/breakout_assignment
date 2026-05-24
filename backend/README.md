# Closira Enquiry API

A lightweight REST API backend that simulates Closira's core customer enquiry-handling workflow. Built with **Python + FastAPI**, using **SQLite** for storage and **FastAPI BackgroundTasks** for async processing.

---

## Quick Start

### 1. Clone / navigate to the project

```bash
cd backend
```

### 2. Create a virtual environment and install dependencies

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Run the server

```bash
uvicorn app.main:app --reload
```

The API is now live at **http://localhost:8000**
Interactive docs: **http://localhost:8000/docs**

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/enquiry` | Create a new inbound customer enquiry. Returns a `job_id` immediately (non-blocking). |
| `POST` | `/enquiry/{id}/follow-up` | Schedule a follow-up for an open enquiry. |
| `POST` | `/enquiry/{id}/escalate` | Manually escalate an enquiry to a human agent. |
| `GET` | `/enquiry/{id}/history` | Full conversation history and status timeline. |
| `GET` | `/health` | API status and database connectivity check. |

Full request/response schemas with examples are available at `/docs`.

---

## Running Tests

```bash
# From the backend/ directory
pytest tests/ -v
```

All 30+ tests cover:
- All five endpoints (happy path + error cases)
- SOP matching unit tests
- Auto-escalation on no SOP match
- Edge cases: invalid channel, missing fields, double escalation, 404s

---

## Database Schema & Reasoning

### Why SQLite?

SQLite was chosen for **zero-config local development** — no external service to install or run. The SQLAlchemy ORM abstracts the database layer completely, so switching to PostgreSQL for production requires only changing the `DATABASE_URL` environment variable:

```bash
DATABASE_URL=postgresql://user:pass@localhost/closira uvicorn app.main:app
```

No code changes needed.

### Schema

```
enquiries
├── id              TEXT PRIMARY KEY (UUID)
├── tenant_id       TEXT             (stubbed — see Scalability section)
├── customer_name   TEXT NOT NULL
├── channel         TEXT NOT NULL    (whatsapp | email | call)
├── message         TEXT NOT NULL
├── status          TEXT NOT NULL    (pending → processing → open | escalated)
├── matched_sop     TEXT
├── suggested_response TEXT
├── escalation_reason  TEXT
├── created_at      DATETIME
└── updated_at      DATETIME

enquiry_events  (append-only audit log)
├── id              TEXT PRIMARY KEY (UUID)
├── enquiry_id      TEXT FK → enquiries.id
├── event_type      TEXT             (created | sop_matched | escalated | follow_up_scheduled | ...)
├── description     TEXT
└── created_at      DATETIME

follow_ups
├── id              TEXT PRIMARY KEY (UUID)
├── enquiry_id      TEXT FK → enquiries.id
├── delay_minutes   INTEGER NOT NULL
├── message_template TEXT
├── scheduled_at    DATETIME NOT NULL
├── status          TEXT             (scheduled | sent | cancelled)
└── created_at      DATETIME
```

**Design decisions:**
- `enquiry_events` is **append-only** — never updated, only inserted. This gives a full audit trail and makes the `/history` endpoint trivial to implement.
- `follow_ups` is a separate table so multiple follow-ups per enquiry are supported.
- `tenant_id` is stubbed on `Enquiry` — in production every query would be scoped by `tenant_id` (FK to a `tenants` table) to support multi-tenancy.

---

## Celery vs FastAPI BackgroundTasks

**Decision: FastAPI BackgroundTasks**

| | FastAPI BackgroundTasks | Celery |
|---|---|---|
| External dependencies | None | Redis or RabbitMQ broker required |
| Setup complexity | Zero | Moderate (broker + worker process) |
| Task retries | Manual | Built-in with exponential back-off |
| Distributed workers | No | Yes |
| Suitable for this task | ✅ | Overkill |

**Reasoning:** The SOP matching task is lightweight (keyword scan + 2 DB writes) and runs in milliseconds. There is no need for a distributed broker, retry queues, or separate worker processes at this scale. FastAPI BackgroundTasks runs in the same process, shares the DB session cleanly, and lets a new engineer `pip install` and run without any infrastructure setup.

**When to migrate to Celery:** If the workload grew to thousands of concurrent enquiries, if tasks needed guaranteed retries on failure, or if we needed to fan out to multiple worker machines — Celery (or ARQ for async Python) would be the right next step.

---

## SOP Engine

Five hardcoded SOPs matched by keyword scoring:

| SOP Name | Trigger Keywords |
|----------|-----------------|
| `booking_enquiry` | book, appointment, schedule, reserve, slot, availability |
| `pricing_question` | price, pricing, cost, fee, rate, plan, premium, how much |
| `complaint` | complaint, unhappy, upset, angry, issue, refund, terrible |
| `after_hours_message` | after hours, closed, weekend, holiday, out of office |
| `general_support` | help, support, assist, question, info, details |

The engine picks the SOP with the **most keyword hits** to handle messages that could match multiple categories. If no SOP matches, the enquiry is **automatically escalated** and an `auto_escalated` event is logged.

---

## Structured Logging

All key events emit JSON-structured logs to stdout:

```json
{"asctime": "2025-05-24T10:00:00", "name": "app.routers.enquiry", "levelname": "INFO", "message": "enquiry_created", "enquiry_id": "abc-123", "channel": "whatsapp", "customer": "Sarah M."}
{"asctime": "2025-05-24T10:00:00", "name": "app.worker", "levelname": "INFO", "message": "sop_matched", "enquiry_id": "abc-123", "sop": "pricing_question"}
{"asctime": "2025-05-24T10:00:00", "name": "app.worker", "levelname": "WARNING", "message": "escalation_triggered", "enquiry_id": "abc-123", "reason": "no_sop_match"}
```

Key log events: `enquiry_created`, `task_started`, `sop_matched`, `escalation_triggered`, `task_processed`, `task_failed`, `follow_up_scheduled`.

---

## Testing the API Manually

Use the included `api_tests.http` file with VS Code REST Client or any `.http` runner.

Or with curl:

```bash
# Health check
curl http://localhost:8000/health

# Create an enquiry
curl -X POST http://localhost:8000/enquiry \
  -H "Content-Type: application/json" \
  -d '{"customer_name": "Sarah M.", "channel": "whatsapp", "message": "What is the pricing for the premium plan?"}'

# Get history (replace JOB_ID with the returned job_id)
curl http://localhost:8000/enquiry/JOB_ID/history

# Schedule a follow-up
curl -X POST http://localhost:8000/enquiry/JOB_ID/follow-up \
  -H "Content-Type: application/json" \
  -d '{"delay_minutes": 30, "message_template": "Hi, just following up!"}'

# Escalate
curl -X POST http://localhost:8000/enquiry/JOB_ID/escalate \
  -H "Content-Type: application/json" \
  -d '{"reason": "Customer requested a manager."}'
```

---

## Trade-offs & Known Limitations

- **Follow-up delivery is not implemented.** The `FollowUp` record is created and scheduled, but no actual message is sent. In production this would be a Celery beat task or a cron job that polls for `scheduled_at <= now()` and dispatches via the appropriate channel adapter.
- **No authentication.** All endpoints are open. Production would require JWT/API key auth scoped per tenant.
- **SQLite concurrency.** SQLite handles concurrent reads well but serialises writes. Under high write load, PostgreSQL is the correct choice.
- **Background task DB session.** The DB session is passed from the request context into the background task. This works correctly with FastAPI BackgroundTasks (same thread pool) but would need rethinking with Celery (separate process).
- **SOP keywords are hardcoded.** In production, SOPs would be stored per-tenant in the database and loaded at runtime.

---

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI app, startup, global error handler
│   ├── database.py      # SQLAlchemy engine + session
│   ├── models.py        # ORM models (Enquiry, EnquiryEvent, FollowUp)
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── sop_engine.py    # Keyword-based SOP matching
│   ├── worker.py        # Background task (SOP match + DB update)
│   └── routers/
│       ├── __init__.py
│       ├── enquiry.py   # All enquiry endpoints
│       └── health.py    # GET /health
├── tests/
│   ├── conftest.py      # Pytest fixtures, test DB setup
│   ├── test_health.py
│   ├── test_enquiry.py  # All endpoint tests
│   └── test_sop_engine.py
├── api_tests.http       # Manual HTTP test file
├── requirements.txt
└── README.md
```
