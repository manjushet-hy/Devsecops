"""
Security Findings Router
Provides catalog of findings discovered across all pipeline scanners.
"""

from typing import List
from fastapi import APIRouter
from ..models.schemas import Finding
from ..data.sample_data import MOCK_FINDINGS

router = APIRouter(tags=["Findings"])


@router.get("/findings", response_model=List[Finding], summary="List security findings")
async def get_findings() -> List[Finding]:
    """Return normalized security findings across Trivy, Gitleaks, Checkov, SonarCloud, and ZAP."""
    return MOCK_FINDINGS

