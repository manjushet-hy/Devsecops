"""
Comprehensive Test Suite for NVD CVE Ingestion, Repository, CLI, and API Router
Validates:
- CVSS metric hierarchy & primary score selection
- Row extraction (descriptions, CWEs, KEV exploited flags)
- Strict CVE ID validation & SQL injection resistance
- Feed name resolution and allow-list rules
- Decompression, parsing, error recovery (corrupt, 404, offline)
- Read-only parameterized SQLite repository queries
- CLI command dispatch (load, lookup, stats)
- FastAPI GET /api/cves/{cve_id} endpoint contracts (200, 404, 422)
- Real-data test for Log4Shell (CVE-2021-44228), skipped if file not present
"""

from io import StringIO
import json
import lzma
from pathlib import Path
import sqlite3
import sys
from typing import Any, Dict
import urllib.error
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.nvd import (
    CveDetail,
    download_feed,
    get_cve,
    get_db_path,
    get_stats,
    init_db,
    parse_feed_archive,
    pick_metric,
    resolve_feed_name,
    save_cves,
    to_row,
    validate_cve_id,
)
from app.nvd.__main__ import cli_load, cli_lookup, cli_stats, main as cli_main


# ============================================================================
# Helpers & Fixtures
# ============================================================================

def make_xz_fixture(data: Any) -> bytes:
    """Create in-memory .xz compressed JSON bytes."""
    raw_json = json.dumps(data).encode("utf-8")
    return lzma.compress(raw_json)


SAMPLE_CVE_DATA = {
    "timestamp": "2026-11-30T10:00:00Z",
    "cve_count": 2,
    "feed_name": "CVE-2021",
    "source": "NVD",
    "cve_items": [
        {
            "id": "CVE-2021-44228",
            "published": "2021-12-10T10:15:00Z",
            "lastModified": "2026-11-20T14:00:00Z",
            "vulnStatus": "Analyzed",
            "descriptions": [
                {"lang": "es", "value": "Descripcion en espanol de prueba"},
                {"lang": "en", "value": "Apache Log4j2 remote code execution via JNDI LDAP lookup."},
            ],
            "metrics": {
                "cvssMetricV31": [
                    {
                        "source": "nvd@nist.gov",
                        "type": "Primary",
                        "cvssData": {
                            "version": "3.1",
                            "vectorString": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H",
                            "baseScore": 10.0,
                            "baseSeverity": "CRITICAL",
                        },
                    },
                    {
                        "source": "cna@apache.org",
                        "type": "Secondary",
                        "cvssData": {
                            "version": "3.1",
                            "vectorString": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H",
                            "baseScore": 10.0,
                            "baseSeverity": "CRITICAL",
                        },
                    },
                ],
            },
            "weaknesses": [
                {
                    "source": "nvd@nist.gov",
                    "type": "Primary",
                    "description": [{"lang": "en", "value": "CWE-502"}],
                },
                {
                    "source": "nvd@nist.gov",
                    "type": "Primary",
                    "description": [{"lang": "en", "value": "CWE-400"}],
                },
            ],
            "references": [
                {"url": "https://logging.apache.org/security"},
                {"url": "https://nvd.nist.gov/vuln/detail/CVE-2021-44228"},
            ],
            "cisaExploitAdd": "2021-12-10",
            "cisaVulnerabilityName": "Apache Log4j2 Remote Code Execution Vulnerability",
        },
        {
            "id": "CVE-2021-99999",
            "published": "2021-05-15T08:00:00Z",
            "lastModified": "2021-05-16T08:00:00Z",
            "vulnStatus": "Awaiting Analysis",
            "descriptions": [{"lang": "en", "value": "Sample vulnerability with no metrics."}],
            "metrics": {},
            "weaknesses": [],
            "references": [],
        },
    ],
}


# ============================================================================
# 1. Metric Selection Tests
# ============================================================================

def test_metric_selection_hierarchy():
    """Verify CVSS v3.1 is chosen when multiple versions exist."""
    metrics = {
        "cvssMetricV2": [{"cvssData": {"baseScore": 7.5, "baseSeverity": "HIGH", "vectorString": "AV:N"}}],
        "cvssMetricV30": [{"cvssData": {"baseScore": 8.0, "baseSeverity": "HIGH", "vectorString": "CVSS:3.0/..."}}],
        "cvssMetricV31": [{"cvssData": {"baseScore": 9.8, "baseSeverity": "CRITICAL", "vectorString": "CVSS:3.1/..."}}],
    }
    score, severity, vector, version = pick_metric(metrics)
    assert version == "V31"
    assert score == 9.8
    assert severity == "CRITICAL"


def test_metric_selection_fallback_to_v30_v40_v2():
    """Verify fallback to v3.0, v4.0, or v2 when v3.1 is absent."""
    metrics_30 = {
        "cvssMetricV30": [{"cvssData": {"baseScore": 8.2, "baseSeverity": "HIGH", "vectorString": "CVSS:3.0/..."}}],
    }
    s, sev, v, ver = pick_metric(metrics_30)
    assert ver == "V30"
    assert s == 8.2

    metrics_40 = {
        "cvssMetricV40": [{"cvssData": {"baseScore": 9.1, "baseSeverity": "CRITICAL", "vectorString": "CVSS:4.0/..."}}],
    }
    s, sev, v, ver = pick_metric(metrics_40)
    assert ver == "V40"
    assert s == 9.1

    metrics_v2 = {
        "cvssMetricV2": [{"cvssData": {"baseScore": 5.0, "baseSeverity": "MEDIUM", "vectorString": "AV:N/AC:L"}}],
    }
    s, sev, v, ver = pick_metric(metrics_v2)
    assert ver == "V2"
    assert s == 5.0


def test_metric_selection_primary_preference():
    """Verify Primary (NVD) metric is preferred over Secondary CNA metrics."""
    metrics = {
        "cvssMetricV31": [
            {
                "type": "Secondary",
                "cvssData": {"baseScore": 7.5, "baseSeverity": "HIGH", "vectorString": "CVSS:3.1/SEC"},
            },
            {
                "type": "Primary",
                "cvssData": {"baseScore": 9.8, "baseSeverity": "CRITICAL", "vectorString": "CVSS:3.1/PRI"},
            },
        ]
    }
    score, severity, vector, version = pick_metric(metrics)
    assert score == 9.8
    assert severity == "CRITICAL"
    assert vector == "CVSS:3.1/PRI"


def test_metric_selection_no_metrics():
    """Verify (None, None, None, None) returned when no metrics exist."""
    assert pick_metric({}) == (None, None, None, None)
    assert pick_metric({"invalid": []}) == (None, None, None, None)
    assert pick_metric(None) == (None, None, None, None)


# ============================================================================
# 2. Row Building Tests
# ============================================================================

def test_to_row_english_description_selection():
    """Verify English description is picked when multiple languages present."""
    row = to_row(SAMPLE_CVE_DATA["cve_items"][0])
    cve_id, published, last_mod, status, desc, score, sev, vec, ver, cwe, ref_cnt, kev, kev_add, kev_name = row
    assert cve_id == "CVE-2021-44228"
    assert desc.startswith("Apache Log4j2")
    assert "espanol" not in desc


def test_to_row_cwe_extraction():
    """Verify weaknesses starting with CWE- are extracted, deduplicated, sorted."""
    row = to_row(SAMPLE_CVE_DATA["cve_items"][0])
    cwe_str = row[9]
    assert cwe_str == "CWE-400,CWE-502"


def test_to_row_cisa_exploited_flag():
    """Verify CISA KEV exploitation fields are mapped correctly."""
    row1 = to_row(SAMPLE_CVE_DATA["cve_items"][0])
    assert row1[11] == 1
    assert row1[12] == "2021-12-10"
    assert "Log4j2" in row1[13]

    row2 = to_row(SAMPLE_CVE_DATA["cve_items"][1])
    assert row2[11] == 0
    assert row2[12] is None
    assert row2[13] is None


# ============================================================================
# 3. ID Validation Tests
# ============================================================================

def test_id_validation_valid():
    """Verify valid CVE patterns are accepted."""
    assert validate_cve_id("CVE-2021-44228") == "CVE-2021-44228"
    assert validate_cve_id("CVE-1999-0001") == "CVE-1999-0001"
    assert validate_cve_id("CVE-2026-1234567") == "CVE-2026-1234567"


def test_id_validation_lowercase():
    """Verify lowercase input is normalized to uppercase."""
    assert validate_cve_id("cve-2021-44228") == "CVE-2021-44228"
    assert validate_cve_id("  cve-2022-1337  ") == "CVE-2022-1337"


def test_id_validation_too_short():
    """Verify sequence with less than 4 digits is rejected."""
    with pytest.raises(ValueError, match="Invalid CVE identifier"):
        validate_cve_id("CVE-2021-123")


def test_id_validation_wrong_prefix():
    """Verify non-CVE prefixes are rejected."""
    with pytest.raises(ValueError, match="Invalid CVE identifier"):
        validate_cve_id("GHSA-1234-5678")
    with pytest.raises(ValueError, match="Invalid CVE identifier"):
        validate_cve_id("VULN-2021-44228")


def test_id_validation_injection_strings():
    """Verify SQL injection payloads and punctuation are rejected."""
    with pytest.raises(ValueError, match="Invalid CVE identifier"):
        validate_cve_id("CVE-2021-44228; DROP TABLE cve;--")
    with pytest.raises(ValueError, match="Invalid CVE identifier"):
        validate_cve_id("CVE-2021-44228' OR '1'='1")
    with pytest.raises(ValueError, match="Invalid CVE identifier"):
        validate_cve_id("../../etc/passwd")


# ============================================================================
# 4. Feed Name Resolution Tests
# ============================================================================

def test_resolve_feed_name_valid():
    """Verify year, recent, and modified feed names are resolved."""
    assert resolve_feed_name("2021") == "CVE-2021"
    assert resolve_feed_name("recent") == "CVE-Recent"
    assert resolve_feed_name("RECENT") == "CVE-Recent"
    assert resolve_feed_name("modified") == "CVE-Modified"


def test_resolve_feed_name_refuses_all():
    """Verify 'all' is explicitly refused with a helpful message."""
    with pytest.raises(ValueError, match="'all' feed option is not permitted"):
        resolve_feed_name("all")
    with pytest.raises(ValueError, match="'all' feed option is not permitted"):
        resolve_feed_name("ALL")


def test_resolve_feed_name_invalid_year_or_text():
    """Verify years outside 1999-current and unknown strings are rejected."""
    with pytest.raises(ValueError, match="Unsupported feed year '1998'"):
        resolve_feed_name("1998")
    with pytest.raises(ValueError, match="Unsupported feed year '2099'"):
        resolve_feed_name("2099")
    with pytest.raises(ValueError, match="Unknown or unsupported feed"):
        resolve_feed_name("unknown-feed")


# ============================================================================
# 5. Loader Archive & Decompression Tests (NO NETWORK)
# ============================================================================

def test_loader_successful_import(tmp_path: Path):
    """Verify successful parsing of a valid xz archive fixture into SQLite."""
    archive_path = tmp_path / "CVE-2021.json.xz"
    archive_path.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))

    rows = parse_feed_archive(archive_path)
    assert len(rows) == 2

    test_db = tmp_path / "test.sqlite"
    count = save_cves(rows, test_db)
    assert count == 2

    cve = get_cve("CVE-2021-44228", test_db)
    assert cve is not None
    assert cve.id == "CVE-2021-44228"
    assert cve.cvss.score == 10.0
    assert cve.cvss.severity == "CRITICAL"
    assert "CWE-502" in cve.cwe
    assert cve.knownExploited.flag is True


def test_loader_idempotent_reimport(tmp_path: Path):
    """Verify importing the same archive twice does not duplicate rows."""
    archive_path = tmp_path / "CVE-2021.json.xz"
    archive_path.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))

    test_db = tmp_path / "test.sqlite"
    rows = parse_feed_archive(archive_path)
    save_cves(rows, test_db)
    save_cves(rows, test_db)  # Re-import

    stats = get_stats(test_db)
    assert stats.totalCount == 2


def test_loader_corrupt_file(tmp_path: Path):
    """Verify corrupt .xz raises ValueError with friendly message."""
    bad_archive = tmp_path / "corrupt.json.xz"
    bad_archive.write_bytes(b"NOT_A_VALID_XZ_ARCHIVE_DATA")

    with pytest.raises(ValueError, match="Corrupt or invalid .xz compression"):
        parse_feed_archive(bad_archive)


def test_loader_missing_file(tmp_path: Path):
    """Verify missing file raises FileNotFoundError."""
    missing = tmp_path / "non_existent.json.xz"
    with pytest.raises(FileNotFoundError, match="Feed archive file not found"):
        parse_feed_archive(missing)


def test_loader_wrong_structure(tmp_path: Path):
    """Verify archive with unexpected structure raises ValueError."""
    bad_struct = tmp_path / "bad_structure.json.xz"
    bad_struct.write_bytes(make_xz_fixture({"invalid_key": "no_cve_items"}))

    with pytest.raises(ValueError, match="missing required 'cve_items'"):
        parse_feed_archive(bad_struct)


def test_loader_offline_network_failure(tmp_path: Path, monkeypatch):
    """Verify network error produces a friendly ConnectionError without raw traceback."""
    def mock_urlopen(*args, **kwargs):
        raise urllib.error.URLError("Temporary failure in name resolution")

    monkeypatch.setattr(urllib.request, "urlopen", mock_urlopen)

    with pytest.raises(ConnectionError, match="Network connection failure"):
        download_feed("CVE-2021", target_dir=tmp_path)


def test_loader_404_not_found(tmp_path: Path, monkeypatch):
    """Verify HTTP 404 produces a friendly FileNotFoundError."""
    def mock_urlopen(*args, **kwargs):
        raise urllib.error.HTTPError("http://example.com", 404, "Not Found", {}, None)

    monkeypatch.setattr(urllib.request, "urlopen", mock_urlopen)

    with pytest.raises(FileNotFoundError, match="HTTP 404"):
        download_feed("CVE-9999", target_dir=tmp_path)


# ============================================================================
# 6. Repository & Statistics Tests
# ============================================================================

def test_repository_read_only_and_not_found(tmp_path: Path):
    """Verify looking up non-existent CVE or querying missing database returns None."""
    missing_db = tmp_path / "missing.sqlite"
    assert get_cve("CVE-2021-44228", missing_db) is None

    # Database exists but CVE is absent
    init_db(missing_db)
    assert get_cve("CVE-2021-99999", missing_db) is None


def test_repository_stats(tmp_path: Path):
    """Verify statistical aggregation across severities and KEV flags."""
    test_db = tmp_path / "stats.sqlite"
    # When missing
    assert get_stats(tmp_path / "no_db.sqlite").totalCount == 0

    archive = tmp_path / "fixture.json.xz"
    archive.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))
    save_cves(parse_feed_archive(archive), test_db)

    stats = get_stats(test_db)
    assert stats.totalCount == 2
    assert stats.knownExploitedCount == 1
    assert "CRITICAL" in stats.severityBreakdown


# ============================================================================
# 7. CLI Command Tests
# ============================================================================

def test_cli_lookup_success(tmp_path: Path, monkeypatch):
    """Verify CLI lookup outputs formatted key-value pairs."""
    test_db = tmp_path / "nvd.sqlite"
    archive = tmp_path / "fixture.json.xz"
    archive.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))
    save_cves(parse_feed_archive(archive), test_db)

    monkeypatch.setattr(settings, "nvd_data_dir", tmp_path)

    buf = StringIO()
    monkeypatch.setattr(sys, "stdout", buf)
    cli_lookup("CVE-2021-44228")
    output = buf.getvalue()

    assert "CVE-2021-44228" in output
    assert "CRITICAL" in output
    assert "CWE-400, CWE-502" in output


def test_cli_lookup_not_found(tmp_path: Path, monkeypatch):
    """Verify CLI lookup exits with code 1 when CVE is absent."""
    monkeypatch.setattr(settings, "nvd_data_dir", tmp_path)
    with pytest.raises(SystemExit):
        cli_lookup("CVE-2021-0000")


def test_cli_stats(tmp_path: Path, monkeypatch):
    """Verify CLI stats prints total count and breakdown."""
    test_db = tmp_path / "nvd.sqlite"
    archive = tmp_path / "fixture.json.xz"
    archive.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))
    save_cves(parse_feed_archive(archive), test_db)

    monkeypatch.setattr(settings, "nvd_data_dir", tmp_path)

    buf = StringIO()
    monkeypatch.setattr(sys, "stdout", buf)
    cli_stats()
    output = buf.getvalue()
    assert "Total CVEs: 2" in output


def test_cli_load(tmp_path: Path, monkeypatch):
    """Verify CLI load downloads, parses, and indexes a feed."""
    archive = tmp_path / "CVE-2021.json.xz"
    archive.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))

    monkeypatch.setattr(settings, "nvd_data_dir", tmp_path)
    # Mock download to return existing fixture archive
    monkeypatch.setattr("app.nvd.loader.download_feed", lambda feed: archive)

    cli_load(["2021"])
    stats = get_stats(tmp_path / "nvd.sqlite")
    assert stats.totalCount == 2


def test_cli_main_help_and_errors(monkeypatch):
    """Verify CLI main handles missing args and unknown commands."""
    monkeypatch.setattr(sys, "argv", ["nvd"])
    with pytest.raises(SystemExit) as exc:
        cli_main()
    assert exc.value.code == 0

    monkeypatch.setattr(sys, "argv", ["nvd", "unknown_cmd"])
    with pytest.raises(SystemExit) as exc:
        cli_main()
    assert exc.value.code == 1


# ============================================================================
# 8. API Endpoint Tests (GET /api/cves/{cve_id})
# ============================================================================

def test_cve_endpoint_found(client: TestClient, tmp_path: Path, monkeypatch):
    """Verify GET /api/cves/{cve_id} returns 200 with CveDetail model."""
    test_db = tmp_path / "nvd.sqlite"
    archive = tmp_path / "fixture.json.xz"
    archive.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))
    save_cves(parse_feed_archive(archive), test_db)

    monkeypatch.setattr(settings, "nvd_data_dir", tmp_path)

    response = client.get("/api/cves/CVE-2021-44228")
    assert response.status_code == 200
    data = response.json()
    model = CveDetail(**data)
    assert model.id == "CVE-2021-44228"
    assert model.cvss.score == 10.0
    assert model.cvss.severity == "CRITICAL"
    assert model.cvss.version == "V31"
    assert "CWE-502" in model.cwe
    assert model.referenceCount == 2
    assert model.knownExploited.flag is True


def test_cve_endpoint_lowercase_accepted(client: TestClient, tmp_path: Path, monkeypatch):
    """Verify lowercase CVE identifier is normalized and returns 200."""
    test_db = tmp_path / "nvd.sqlite"
    archive = tmp_path / "fixture.json.xz"
    archive.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))
    save_cves(parse_feed_archive(archive), test_db)

    monkeypatch.setattr(settings, "nvd_data_dir", tmp_path)

    response = client.get("/api/cves/cve-2021-44228")
    assert response.status_code == 200
    assert response.json()["id"] == "CVE-2021-44228"


def test_cve_endpoint_not_found_404(client: TestClient, tmp_path: Path, monkeypatch):
    """Verify absent CVE returns 404 with helpful guidance."""
    monkeypatch.setattr(settings, "nvd_data_dir", tmp_path)
    response = client.get("/api/cves/CVE-2021-99999")
    assert response.status_code == 404
    assert "not found in local database" in response.json()["detail"]


def test_cve_endpoint_invalid_422(client: TestClient):
    """Verify malformed CVE IDs return 422 Unprocessable Entity."""
    # Too short sequence
    resp1 = client.get("/api/cves/CVE-2021-12")
    assert resp1.status_code == 422
    assert "Must follow CVE-YYYY-NNNN format" in resp1.json()["detail"]

    # Wrong prefix
    resp2 = client.get("/api/cves/GHSA-1234-5678")
    assert resp2.status_code == 422

    # Arbitrary text
    resp3 = client.get("/api/cves/not-a-cve-id")
    assert resp3.status_code == 422


def test_cve_endpoint_sql_injection_rejected(client: TestClient):
    """Verify SQL injection payloads in URL path are safely rejected with 422."""
    response = client.get("/api/cves/CVE-2021-44228;DROP TABLE cve;--")
    assert response.status_code == 422


# ============================================================================
# Additional Edge Case & Branch Coverage Tests
# ============================================================================

def test_type_guards_and_empty_inputs():
    """Verify non-string inputs and empty row saves are handled gracefully."""
    with pytest.raises(ValueError, match="must be a string"):
        validate_cve_id(123)  # type: ignore

    with pytest.raises(ValueError, match="must be a string"):
        resolve_feed_name(456)  # type: ignore

    assert save_cves([]) == 0


def test_download_feed_existing_file(tmp_path: Path):
    """Verify download_feed immediately returns when target archive already exists."""
    existing = tmp_path / "CVE-2021.json.xz"
    existing.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA))
    result = download_feed("CVE-2021", target_dir=tmp_path)
    assert result == existing


def test_download_feed_http_error_500(tmp_path: Path, monkeypatch):
    """Verify HTTP 500 raises RuntimeError with status code."""
    def mock_urlopen(*args, **kwargs):
        raise urllib.error.HTTPError("http://example.com", 500, "Internal Server Error", {}, None)

    monkeypatch.setattr(urllib.request, "urlopen", mock_urlopen)
    with pytest.raises(RuntimeError, match="HTTP error 500"):
        download_feed("CVE-2021", target_dir=tmp_path)


def test_parse_feed_archive_bare_list_and_invalid_items(tmp_path: Path):
    """Verify bare list root is accepted and non-list cve_items raises ValueError."""
    bare_list_file = tmp_path / "bare_list.json.xz"
    bare_list_file.write_bytes(make_xz_fixture(SAMPLE_CVE_DATA["cve_items"]))
    rows = parse_feed_archive(bare_list_file)
    assert len(rows) == 2

    invalid_items_file = tmp_path / "invalid_items.json.xz"
    invalid_items_file.write_bytes(make_xz_fixture({"cve_items": "not-a-list"}))
    with pytest.raises(ValueError, match="expected list"):
        parse_feed_archive(invalid_items_file)


def test_cli_error_branches(tmp_path: Path, monkeypatch):
    """Verify CLI error branches exit cleanly with code 1."""
    monkeypatch.setattr(settings, "nvd_data_dir", tmp_path)

    # Empty feeds list in cli_load
    with pytest.raises(SystemExit) as exc:
        cli_load([])
    assert exc.value.code == 1

    # Invalid feed name in cli_load
    with pytest.raises(SystemExit) as exc:
        cli_load(["all"])
    assert exc.value.code == 1

    # Download error in cli_load
    def mock_download_error(feed):
        raise ConnectionError("Simulated network drop")
    monkeypatch.setattr("app.nvd.__main__.download_feed", mock_download_error)
    with pytest.raises(SystemExit) as exc:
        cli_load(["2021"])
    assert exc.value.code == 1

    # Ingestion parse error in cli_load
    monkeypatch.setattr("app.nvd.__main__.download_feed", lambda feed: tmp_path / "dummy.json.xz")
    def mock_parse_error(path):
        raise ValueError("Corrupt JSON")
    monkeypatch.setattr("app.nvd.__main__.parse_feed_archive", mock_parse_error)
    with pytest.raises(SystemExit) as exc:
        cli_load(["2021"])
    assert exc.value.code == 1

    # cli_lookup with invalid ID
    with pytest.raises(SystemExit) as exc:
        cli_lookup("bad-id")
    assert exc.value.code == 1


def test_cli_main_dispatch(monkeypatch):
    """Verify main() dispatch for load, lookup, stats, and missing args."""
    calls = []
    monkeypatch.setattr("app.nvd.__main__.cli_load", lambda feeds: calls.append(("load", feeds)))
    monkeypatch.setattr("app.nvd.__main__.cli_lookup", lambda cve_id: calls.append(("lookup", cve_id)))
    monkeypatch.setattr("app.nvd.__main__.cli_stats", lambda: calls.append(("stats",)))

    monkeypatch.setattr(sys, "argv", ["nvd", "load", "2021"])
    cli_main()
    assert calls[-1] == ("load", ["2021"])

    monkeypatch.setattr(sys, "argv", ["nvd", "lookup", "CVE-2021-44228"])
    cli_main()
    assert calls[-1] == ("lookup", "CVE-2021-44228")

    monkeypatch.setattr(sys, "argv", ["nvd", "lookup"])
    with pytest.raises(SystemExit) as exc:
        cli_main()
    assert exc.value.code == 1

    monkeypatch.setattr(sys, "argv", ["nvd", "stats"])
    cli_main()
    assert calls[-1] == ("stats",)


def test_cve_real_data_2021_log4shell():
    """
    Real-data verification test against official NVD 2021 feed.
    Automatically skipped unless backend/data/nvd/CVE-2021.json.xz and the database exist.
    Asserts ground truth for CVE-2021-44228:
      - score: 10.0
      - severity: CRITICAL
      - version: V31
      - CWE-502 present
      - knownExploited.flag is True
      - referenceCount >= 100
    """
    archive_path = settings.nvd_data_dir / "CVE-2021.json.xz"
    db_path = settings.nvd_db_path

    if not archive_path.exists() or not db_path.exists():
        pytest.skip(
            f"Real-data test skipped: {archive_path.name} or {db_path.name} not found. "
            f"Run 'python -m app.nvd load 2021' to populate real data."
        )

    record = get_cve("CVE-2021-44228")
    assert record is not None, "CVE-2021-44228 must exist in real 2021 database"
    assert record.cvss.score == 10.0
    assert record.cvss.severity == "CRITICAL"
    assert record.cvss.version == "V31"
    assert "CWE-502" in record.cwe
    assert record.knownExploited.flag is True
    assert record.referenceCount >= 100

