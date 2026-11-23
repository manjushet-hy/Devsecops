"""
Health Check Router
Provides service availability and readiness status.
"""

from datetime import datetime, timezone
from fastapi import APIRouter
from ..models.schemas import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Service health status")
async def get_health() -> HealthResponse:
    """Return health status, current timestamp, and operating mode."""
    return HealthResponse(
        status="ok",
        service="gaterail-backend",
        version="1.0.0",
        timestamp=datetime.now(timezone.utc).isoformat(),
        mode="static sample data",
    )

