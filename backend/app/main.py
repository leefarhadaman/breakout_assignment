"""
Closira Enquiry API — entry point.
"""

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.database import Base, engine
from app.routers import enquiry, health
from app.logger import get_logger

logger = get_logger(__name__)

# Create all tables on startup (idempotent)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Closira Enquiry API",
    description=(
        "REST API that powers Closira's inbound customer enquiry-handling pipeline. "
        "Handles enquiry creation, async SOP matching, follow-up scheduling, "
        "escalation management, and full conversation history."
    ),
    version="1.0.0",
    contact={"name": "Closira Engineering"},
    license_info={"name": "Private"},
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(enquiry.router)
app.include_router(health.router)


# ── Global exception handler ──────────────────────────────────────────────────
@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.error(
        "unhandled_exception",
        extra={"path": request.url.path, "error": str(exc)},
    )
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred. Please try again later."},
    )


@app.get("/", include_in_schema=False)
def root():
    return {"message": "Closira Enquiry API is running. Visit /docs for the full API reference."}
