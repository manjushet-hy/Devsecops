"""
GateRail NVD Ingestion & Lookup Package
Exposes CVE loading, parsing, and repository functions.
"""

from .loader import (
    BASE_URL,
    CVE_ID_PATTERN,
    download_feed,
    parse_feed_archive,
    pick_metric,
    resolve_feed_name,
    to_row,
    validate_cve_id,
)
from .repository import get_cve, get_db_path, get_stats, init_db, save_cves
from .schemas import CveDetail, CvssInfo, KnownExploitedInfo, NvdStats

__all__ = [
    "BASE_URL",
    "CVE_ID_PATTERN",
    "CveDetail",
    "CvssInfo",
    "KnownExploitedInfo",
    "NvdStats",
    "download_feed",
    "get_cve",
    "get_db_path",
    "get_stats",
    "init_db",
    "parse_feed_archive",
    "pick_metric",
    "resolve_feed_name",
    "save_cves",
    "to_row",
    "validate_cve_id",
]

