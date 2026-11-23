"""
Pipeline Summary Router
Provides aggregated executive KPIs, timing metrics, and before/after statistics.
"""

from fastapi import APIRouter
from ..models.schemas import MetricSummary
from ..data.sample_data import MOCK_METRIC_SUMMARY

router = APIRouter(tags=["Summary"])


@router.get("/summary", response_model=MetricSummary, summary="Aggregated security metrics summary")
async def get_summary() -> MetricSummary:
    """Return high-level KPI cards, timing overhead, and before/after issue comparisons."""
    return MOCK_METRIC_SUMMARY

