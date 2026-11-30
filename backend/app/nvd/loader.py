"""
NVD Feed Loader & Data Ingestion Engine
Downloads and imports compressed NVD JSON feeds (fkie-cad/nvd-json-data-feeds)
into a local read-only SQLite database.
"""

from datetime import datetime, timezone
import json
import lzma
from pathlib import Path
import re
from typing import Any, Dict, List, Optional, Tuple
import urllib.error
import urllib.request

from ..config import settings
from .schemas import CveDetail, CvssInfo, KnownExploitedInfo

BASE_URL = "https://github.com/fkie-cad/nvd-json-data-feeds/releases/latest/download/"
CVE_ID_PATTERN = re.compile(r"^CVE-\d{4}-\d{4,}$", re.IGNORECASE)


def validate_cve_id(cve_id: str) -> str:
    """
    Validate and normalize a CVE identifier.
    Must follow CVE-YYYY-NNNN format (4-digit year, 4+ digit sequence number).
    Returns uppercase normalized identifier or raises ValueError.
    """
    if not isinstance(cve_id, str):
        raise ValueError("CVE identifier must be a string")
    clean_id = cve_id.strip()
    if not CVE_ID_PATTERN.match(clean_id):
        raise ValueError(
            f"Invalid CVE identifier '{cve_id}'. Must follow CVE-YYYY-NNNN format (e.g. CVE-2021-44228)."
        )
    return clean_id.upper()


def resolve_feed_name(arg: str) -> str:
    """
    Validate feed argument and return standard feed name.
    Allowed feeds:
      - Year strings/integers from 1999 up to the current year.
      - 'recent' -> 'CVE-Recent'
      - 'modified' -> 'CVE-Modified'
    Refuses 'all' or any unsupported feed with a helpful message.
    """
    if not isinstance(arg, str):
        raise ValueError("Feed argument must be a string")
    clean = arg.strip().lower()

    if clean == "all":
        raise ValueError(
            "The 'all' feed option is not permitted. Please specify specific years (e.g. '2021') or 'recent'."
        )

    if clean == "recent":
        return "CVE-Recent"
    if clean == "modified":
        return "CVE-Modified"

    current_year = datetime.now(timezone.utc).year
    if clean.isdigit():
        year = int(clean)
        if 1999 <= year <= current_year:
            return f"CVE-{year}"
        raise ValueError(
            f"Unsupported feed year '{arg}'. Year must be between 1999 and {current_year}."
        )

    raise ValueError(
        f"Unknown or unsupported feed '{arg}'. Allowed feeds: 'recent', 'modified', or years 1999–{current_year}."
    )


def pick_metric(metrics: Dict[str, Any]) -> Tuple[Optional[float], Optional[str], Optional[str], Optional[str]]:
    """
    Select the highest-fidelity CVSS metric available.
    Hierarchy:
      1. cvssMetricV31 (CVSS 3.1)
      2. cvssMetricV30 (CVSS 3.0)
      3. cvssMetricV40 (CVSS 4.0)
      4. cvssMetricV2  (CVSS 2.0)
    For a given version, prefer the 'Primary' (NVD assigned) score over 'Secondary' CNA scores.
    Returns: (score, severity, vector, version)
    """
    if not isinstance(metrics, dict):
        return None, None, None, None

    for key in ("cvssMetricV31", "cvssMetricV30", "cvssMetricV40", "cvssMetricV2"):
        items = metrics.get(key)
        if items and isinstance(items, list):
            # Prefer Primary type score if available
            best = next((m for m in items if isinstance(m, dict) and m.get("type") == "Primary"), items[0])
            if not isinstance(best, dict):
                continue
            cvss_data = best.get("cvssData", {})
            severity = cvss_data.get("baseSeverity") or best.get("baseSeverity")
            if severity and isinstance(severity, str):
                severity = severity.upper()
            score = cvss_data.get("baseScore")
            vector = cvss_data.get("vectorString")
            version = key.replace("cvssMetric", "")
            return score, severity, vector, version

    return None, None, None, None


def to_row(cve_item: Dict[str, Any]) -> Tuple:
    """
    Transform raw NVD CVE JSON item into a flattened tuple matching SQLite schema:
    (id, published, last_modified, status, description, cvss_score, cvss_severity,
     cvss_vector, cvss_version, cwe, reference_count, known_exploited, exploited_added, exploited_name)
    """
    cve_id = cve_item.get("id", "")
    descriptions = cve_item.get("descriptions", [])
    description = ""
    if isinstance(descriptions, list):
        description = next((d.get("value", "") for d in descriptions if isinstance(d, dict) and d.get("lang") == "en"), "")

    score, severity, vector, version = pick_metric(cve_item.get("metrics", {}))

    # Extract all unique CWE references (e.g. CWE-502)
    cwes = sorted({
        d.get("value", "")
        for w in cve_item.get("weaknesses", [])
        if isinstance(w, dict)
        for d in w.get("description", [])
        if isinstance(d, dict) and d.get("value", "").startswith("CWE-")
    })
    cwe_str = ",".join(cwes)

    references = cve_item.get("references", [])
    ref_count = len(references) if isinstance(references, list) else 0

    cisa_added = cve_item.get("cisaExploitAdd")
    cisa_name = cve_item.get("cisaVulnerabilityName")
    known_exploited = 1 if cisa_added else 0

    return (
        cve_id,
        cve_item.get("published"),
        cve_item.get("lastModified"),
        cve_item.get("vulnStatus"),
        description,
        score,
        severity,
        vector,
        version,
        cwe_str,
        ref_count,
        known_exploited,
        cisa_added,
        cisa_name,
    )


def download_feed(
    feed_name: str,
    target_dir: Optional[Path] = None,
    timeout: int = 30,
    base_url: str = BASE_URL,
) -> Path:
    """
    Download a feed archive from the fixed mirror URL to an anchored directory.
    Uses an atomic .tmp download pattern to prevent partial writes.
    Standard library urllib only.
    """
    out_dir = target_dir or settings.nvd_data_dir
    out_dir.mkdir(parents=True, exist_ok=True)
    target = out_dir / f"{feed_name}.json.xz"

    if target.exists() and target.stat().st_size > 0:
        return target

    tmp_target = out_dir / f"{feed_name}.json.xz.tmp"
    url = f"{base_url}{feed_name}.json.xz"

    req = urllib.request.Request(
        url,
        headers={"User-Agent": "GateRail-NVD-Loader/1.0 (DevSecOps Policy-as-Code)"},
    )

    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            with open(tmp_target, "wb") as f_out:
                while True:
                    chunk = response.read(65536)
                    if not chunk:
                        break
                    f_out.write(chunk)
        # Atomic replace once complete
        tmp_target.replace(target)
        return target
    except urllib.error.HTTPError as e:
        if tmp_target.exists():
            tmp_target.unlink()
        if e.code == 404:
            raise FileNotFoundError(f"NVD feed '{feed_name}' not found on remote mirror (HTTP 404): {url}")
        raise RuntimeError(f"HTTP error {e.code} while downloading NVD feed '{feed_name}': {e.reason}")
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        if tmp_target.exists():
            tmp_target.unlink()
        reason = getattr(e, "reason", str(e))
        raise ConnectionError(
            f"Network connection failure while downloading NVD feed '{feed_name}' from {url}: {reason}"
        )


def parse_feed_archive(archive_path: Path) -> List[Tuple]:
    """
    Decompress and parse an xz-compressed NVD feed archive into flattened row tuples.
    Validates archive integrity and expected JSON structure.
    """
    if not archive_path.exists():
        raise FileNotFoundError(f"Feed archive file not found: {archive_path}")

    try:
        with lzma.open(archive_path, "rt", encoding="utf-8") as f:
            try:
                data = json.load(f)
            except json.JSONDecodeError as e:
                raise ValueError(f"Corrupt or invalid JSON content in archive {archive_path.name}: {e}")
    except (lzma.LZMAError, EOFError, OSError) as e:
        raise ValueError(f"Corrupt or invalid .xz compression in archive {archive_path.name}: {e}")

    if not isinstance(data, dict) or "cve_items" not in data:
        # Fallback check if it's a bare list
        if isinstance(data, list):
            items = data
        else:
            raise ValueError(
                f"Unexpected feed structure in {archive_path.name}: missing required 'cve_items' list key."
            )
    else:
        items = data["cve_items"]

    if not isinstance(items, list):
        raise ValueError(f"Invalid 'cve_items' in {archive_path.name}: expected list, found {type(items).__name__}.")

    return [to_row(item) for item in items if isinstance(item, dict) and item.get("id")]

