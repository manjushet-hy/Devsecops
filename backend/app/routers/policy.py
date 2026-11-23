"""
Kyverno Policy Decisions Router
Provides Kubernetes admission control audit logs and policy enforcement events.
"""

from typing import List
from fastapi import APIRouter
from ..models.schemas import PolicyDecision
from ..data.sample_data import MOCK_POLICY_DECISIONS

router = APIRouter(tags=["Policy Decisions"])


@router.get("/policy-decisions", response_model=List[PolicyDecision], summary="List Kyverno admission decisions")
async def get_policy_decisions() -> List[PolicyDecision]:
    """Return runtime admission control decisions (Allowed / Blocked) enforced by Kyverno."""
    return MOCK_POLICY_DECISIONS

