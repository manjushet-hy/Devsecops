"""
Stage Analysis Router
Provides per-tool deep dive metrics, pass rates, durations, and remediation advice.
"""

from typing import List
from fastapi import APIRouter
from ..models.schemas import ToolAnalysis
from ..data.sample_data import MOCK_STAGE_ANALYSIS

router = APIRouter(tags=["Stage Analysis"])


@router.get("/stage-analysis", response_model=List[ToolAnalysis], summary="List tool-level stage analysis")
async def get_stage_analysis() -> List[ToolAnalysis]:
    """Return tool-by-tool statistics, gate rules, common mistakes, and avoidance guidance."""
    return MOCK_STAGE_ANALYSIS

