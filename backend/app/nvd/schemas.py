"""
Pydantic Schemas for NVD CVE Lookup and Feeds
Defines response shapes for the CVE lookup API and CLI utilities.
"""

from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class CvssInfo(BaseModel):
    """CVSS scoring and vector metadata."""
    score: Optional[float] = None
    severity: Optional[str] = None
    vector: Optional[str] = None
    version: Optional[str] = None


class KnownExploitedInfo(BaseModel):
    """CISA Known Exploited Vulnerability (KEV) status."""
    flag: bool = False
    added: Optional[str] = None
    name: Optional[str] = None


class CveDetail(BaseModel):
    """Detailed CVE record returned by GET /api/cves/{cve_id}."""
    id: str
    published: Optional[str] = None
    lastModified: Optional[str] = None
    status: Optional[str] = None
    description: Optional[str] = None
    cvss: CvssInfo
    cwe: List[str] = Field(default_factory=list)
    referenceCount: int = 0
    knownExploited: KnownExploitedInfo


class NvdStats(BaseModel):
    """Summary statistics of locally indexed CVEs."""
    totalCount: int
    severityBreakdown: Dict[str, int] = Field(default_factory=dict)
    knownExploitedCount: int

