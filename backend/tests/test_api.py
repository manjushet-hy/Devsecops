"""
Comprehensive API Contract & Response Validation Tests
Validates all endpoints return expected status codes and conform strictly to Pydantic domain models.
"""

from fastapi.testclient import TestClient
from app.models.schemas import (
    HealthResponse,
    MetricSummary,
    Run,
    Finding,
    PolicyDecision,
    EvidenceItem,
    ToolAnalysis,
)


def test_health_endpoint(client: TestClient):
    """GET /api/health must return 200 and conform to HealthResponse schema."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    model = HealthResponse(**data)
    assert model.status == "ok"
    assert model.service == "gaterail-backend"
    assert model.version == "1.0.0"
    assert model.mode == "static sample data"
    assert model.timestamp is not None


def test_summary_endpoint(client: TestClient):
    """GET /api/summary must return 200 and conform to MetricSummary schema."""
    response = client.get("/api/summary")
    assert response.status_code == 200
    data = response.json()
    model = MetricSummary(**data)
    assert len(model.kpis) == 4
    assert len(model.stages) == 6
    assert len(model.trackedMetrics) == 5
    assert len(model.toolRemediations) == 5
    assert model.headline.totalTracked == 55
    assert model.headline.totalEliminated == 52
    assert model.headline.eliminatedPercentage == 94.5
    assert model.latestRun.id == 42
    assert model.timing.baselineSeconds == 32
    assert model.timing.totalSeconds == 425


def test_runs_list_endpoint(client: TestClient):
    """GET /api/runs must return 200 and conform to List[Run] schema."""
    response = client.get("/api/runs")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 5
    runs = [Run(**item) for item in data]
    assert runs[0].id == 42
    assert runs[0].status == "Passed"
    assert runs[1].id == 41
    assert runs[1].status == "Failed"
    assert runs[4].id == 38
    assert runs[4].failedStageIndex == -2


def test_run_by_id_success(client: TestClient):
    """GET /api/runs/{id} must return 200 and conform to Run schema for valid ID."""
    response = client.get("/api/runs/42")
    assert response.status_code == 200
    data = response.json()
    run = Run(**data)
    assert run.id == 42
    assert run.status == "Passed"
    assert run.commitHash == "a7c92e1"
    assert run.branch == "main"
    assert run.failedStageIndex == -1


def test_run_by_id_failure_case(client: TestClient):
    """GET /api/runs/{id} for failed run #41 returns correct failure attributes."""
    response = client.get("/api/runs/41")
    assert response.status_code == 200
    data = response.json()
    run = Run(**data)
    assert run.id == 41
    assert run.status == "Failed"
    assert run.failedStageIndex == 2
    assert run.failedAt == "Trivy (Container CVE)"


def test_run_by_id_not_found(client: TestClient):
    """GET /api/runs/{id} must return 404 with error detail for unknown ID."""
    response = client.get("/api/runs/999")
    assert response.status_code == 404
    data = response.json()
    assert "detail" in data
    assert "999" in data["detail"]


def test_findings_endpoint(client: TestClient):
    """GET /api/findings must return 200 and conform to List[Finding] schema."""
    response = client.get("/api/findings")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 5
    findings = [Finding(**item) for item in data]
    severities = {f.severity for f in findings}
    assert "Critical" in severities
    assert "High" in severities


def test_policy_decisions_endpoint(client: TestClient):
    """GET /api/policy-decisions must return 200 and conform to List[PolicyDecision] schema."""
    response = client.get("/api/policy-decisions")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 3
    decisions = [PolicyDecision(**item) for item in data]
    assert all(d.enforcedBy == "Kyverno" for d in decisions)
    statuses = {d.decision for d in decisions}
    assert "Allowed" in statuses
    assert "Blocked" in statuses


def test_evidence_endpoint(client: TestClient):
    """GET /api/evidence must return 200 and conform to List[EvidenceItem] schema."""
    response = client.get("/api/evidence")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 3
    evidence = [EvidenceItem(**item) for item in data]
    assert any("cosign" in item.name.lower() for item in evidence)
    assert any("trivy" in item.name.lower() for item in evidence)


def test_stage_analysis_endpoint(client: TestClient):
    """GET /api/stage-analysis must return 200 and conform to List[ToolAnalysis] schema."""
    response = client.get("/api/stage-analysis")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 7
    analyses = [ToolAnalysis(**item) for item in data]
    tools = {a.tool for a in analyses}
    assert "Gitleaks" in tools
    assert "Trivy" in tools
    assert "Checkov" in tools
    assert "Kyverno" in tools


def test_cors_preflight_allowed_origin(client: TestClient):
    """OPTIONS preflight from http://localhost:5173 returns allowed CORS headers."""
    response = client.options(
        "/api/summary",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_cors_preflight_disallowed_origin(client: TestClient):
    """OPTIONS preflight from unauthorized origin does not return allow-origin header."""
    response = client.options(
        "/api/summary",
        headers={
            "Origin": "http://malicious-site.com",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.headers.get("access-control-allow-origin") != "http://malicious-site.com"

