"""
CVE Lookup Router
Exposes GET /api/cves/{cve_id} returning enriched vulnerability intelligence
from the local NVD SQLite database.
"""

from fastapi import APIRouter, HTTPException, status
from ..nvd.loader import validate_cve_id
from ..nvd.repository import get_cve
from ..nvd.schemas import CveDetail

router = APIRouter(tags=["CVEs"])


@router.get(
    "/cves/{cve_id}",
    response_model=CveDetail,
    summary="Look up detailed CVE vulnerability information",
    responses={
        200: {"description": "Detailed vulnerability record found and returned."},
        404: {"description": "CVE identifier not found in local database."},
        422: {"description": "Invalid CVE identifier format."},
    },
)
async def get_cve_by_id(cve_id: str) -> CveDetail:
    """
    Look up a single CVE by identifier (e.g. CVE-2021-44228).
    - Case-insensitive, normalized to uppercase.
    - Requires valid CVE format: CVE-YYYY-NNNN (4-digit year, 4+ digit number).
    - Returns CVSS metrics, CWE weaknesses, reference counts, and CISA KEV exploitation status.
    - Opens database in strict read-only mode using parameterized SQL.
    """
    try:
        clean_id = validate_cve_id(cve_id)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e),
        )

    record = get_cve(clean_id)
    if not record:
        parts = clean_id.split("-")
        year_hint = parts[1] if len(parts) > 1 else "YEAR"
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                f"CVE '{clean_id}' not found in local database. "
                f"Load the matching year feed first (e.g. 'python -m app.nvd load {year_hint}')."
            ),
        )

    return record

