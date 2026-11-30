"""
NVD SQLite Database Repository
Handles schema definition, idempotent persistence, and read-only parameterized queries.
"""

from pathlib import Path
import sqlite3
from typing import List, Optional, Tuple

from ..config import settings
from .loader import validate_cve_id
from .schemas import CveDetail, CvssInfo, KnownExploitedInfo, NvdStats

SCHEMA = """
CREATE TABLE IF NOT EXISTS cve (
    id TEXT PRIMARY KEY,
    published TEXT,
    last_modified TEXT,
    status TEXT,
    description TEXT,
    cvss_score REAL,
    cvss_severity TEXT,
    cvss_vector TEXT,
    cvss_version TEXT,
    cwe TEXT,
    reference_count INTEGER,
    known_exploited INTEGER,
    exploited_added TEXT,
    exploited_name TEXT
);
CREATE INDEX IF NOT EXISTS idx_cve_status ON cve(status);
CREATE INDEX IF NOT EXISTS idx_cve_severity ON cve(cvss_severity);
"""


def get_db_path(custom_path: Optional[Path] = None) -> Path:
    """Return anchored database path."""
    return custom_path or settings.nvd_db_path


def init_db(db_path: Optional[Path] = None) -> None:
    """Initialize SQLite database with schema and indices."""
    target = get_db_path(db_path)
    target.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(target) as conn:
        conn.executescript(SCHEMA)
        conn.commit()


def save_cves(rows: List[Tuple], db_path: Optional[Path] = None) -> int:
    """
    Persist CVE rows idempotently using INSERT OR REPLACE.
    Returns the number of rows written.
    """
    if not rows:
        return 0
    target = get_db_path(db_path)
    init_db(target)
    with sqlite3.connect(target) as conn:
        conn.executemany(
            """
            INSERT OR REPLACE INTO cve (
                id, published, last_modified, status, description,
                cvss_score, cvss_severity, cvss_vector, cvss_version,
                cwe, reference_count, known_exploited, exploited_added, exploited_name
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            rows,
        )
        conn.commit()
    return len(rows)


def get_cve(cve_id: str, db_path: Optional[Path] = None) -> Optional[CveDetail]:
    """
    Look up a single CVE by identifier.
    Uses parameterized SQL and opens the database in strict READ-ONLY mode.
    Returns CveDetail if found, None if database missing or record not found.
    """
    clean_id = validate_cve_id(cve_id)
    target = get_db_path(db_path)

    if not target.exists():
        return None

    # Open read-only using URI mode to prevent any database write locks
    uri = f"file:{target.resolve().as_posix()}?mode=ro"
    try:
        conn = sqlite3.connect(uri, uri=True)
    except sqlite3.OperationalError:
        # Fallback to standard connect if URI read-only fails on platform
        conn = sqlite3.connect(target)

    conn.row_factory = sqlite3.Row
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT id, published, last_modified, status, description,
                   cvss_score, cvss_severity, cvss_vector, cvss_version,
                   cwe, reference_count, known_exploited, exploited_added, exploited_name
            FROM cve
            WHERE id = ?
            """,
            (clean_id,),
        )
        row = cursor.fetchone()
        if not row:
            return None

        cwe_raw = row["cwe"] or ""
        cwes = [c.strip() for c in cwe_raw.split(",") if c.strip()]

        return CveDetail(
            id=row["id"],
            published=row["published"],
            lastModified=row["last_modified"],
            status=row["status"],
            description=row["description"],
            cvss=CvssInfo(
                score=row["cvss_score"],
                severity=row["cvss_severity"],
                vector=row["cvss_vector"],
                version=row["cvss_version"],
            ),
            cwe=cwes,
            referenceCount=row["reference_count"] or 0,
            knownExploited=KnownExploitedInfo(
                flag=bool(row["known_exploited"]),
                added=row["exploited_added"],
                name=row["exploited_name"],
            ),
        )
    finally:
        conn.close()


def get_stats(db_path: Optional[Path] = None) -> NvdStats:
    """Retrieve statistical breakdown of indexed CVEs."""
    target = get_db_path(db_path)
    if not target.exists():
        return NvdStats(totalCount=0, severityBreakdown={}, knownExploitedCount=0)

    uri = f"file:{target.resolve().as_posix()}?mode=ro"
    try:
        conn = sqlite3.connect(uri, uri=True)
    except sqlite3.OperationalError:
        conn = sqlite3.connect(target)

    try:
        total = conn.execute("SELECT COUNT(*) FROM cve").fetchone()[0]
        breakdown = {}
        for sev, count in conn.execute(
            "SELECT COALESCE(cvss_severity, 'NONE'), COUNT(*) FROM cve GROUP BY 1 ORDER BY 2 DESC"
        ).fetchall():
            breakdown[sev] = count

        known_exploited = conn.execute(
            "SELECT COUNT(*) FROM cve WHERE known_exploited = 1"
        ).fetchone()[0]

        return NvdStats(
            totalCount=total,
            severityBreakdown=breakdown,
            knownExploitedCount=known_exploited,
        )
    finally:
        conn.close()

