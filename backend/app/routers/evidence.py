"""
Compliance Evidence Router
Provides audit evidence artifacts, cryptographic signatures, and scan reports.
"""

from typing import List
from fastapi import APIRouter
from ..models.schemas import EvidenceItem
from ..data.sample_data import MOCK_EVIDENCE

router = APIRouter(tags=["Evidence"])


@router.get("/evidence", response_model=List[EvidenceItem], summary="List compliance audit evidence artifacts")
async def get_evidence() -> List[EvidenceItem]:
    """Return cryptographic signatures, JSON scan reports, and compliance evidence items."""
    return MOCK_EVIDENCE

