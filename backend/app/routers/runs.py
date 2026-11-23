"""
Pipeline Runs Router
Provides execution history and detailed run records.
"""

from typing import List
from fastapi import APIRouter, HTTPException, status
from ..models.schemas import Run
from ..data.sample_data import MOCK_RUNS

router = APIRouter(tags=["Runs"])


@router.get("/runs", response_model=List[Run], summary="List all pipeline execution runs")
async def get_runs() -> List[Run]:
    """Return all pipeline runs from #42 down to baseline #38."""
    return MOCK_RUNS


@router.get("/runs/{run_id}", response_model=Run, summary="Get details for a specific pipeline run")
async def get_run_by_id(run_id: int) -> Run:
    """Return detailed metrics and status for a specific pipeline run by ID."""
    for run in MOCK_RUNS:
        if run.id == run_id:
            return run
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Run #{run_id} not found in execution history",
    )

