"""
Automated Contract Drift Test (Backend sample_data.py vs Frontend mockData.ts)
Fails if backend/app/data/sample_data.py and frontend/src/services/mockData.ts
disagree on any number, label, stage duration, run (#38-#42), finding, policy,
evidence artifact, or stage analysis entry.
"""

import json
import subprocess
from pathlib import Path

from app.data.sample_data import (
    MOCK_EVIDENCE,
    MOCK_FINDINGS,
    MOCK_KPIS,
    MOCK_METRIC_SUMMARY,
    MOCK_POLICY_DECISIONS,
    MOCK_RUNS,
    MOCK_STAGE_ANALYSIS,
    MOCK_STAGES,
    MOCK_TIMING_SUMMARY,
    MOCK_TOOL_REMEDIATIONS,
    MOCK_TRACKED_METRICS,
)


def _load_frontend_mock_data() -> dict:
    repo_root = Path(__file__).resolve().parents[2]
    frontend_dir = repo_root / "frontend"
    node_script = (
        "import('esbuild').then(async (e) => {"
        "  const res = await e.build({"
        "    entryPoints: ['src/services/mockData.ts'],"
        "    bundle: true,"
        "    write: false,"
        "    format: 'cjs',"
        "    platform: 'node',"
        "  });"
        "  const m = { exports: {} };"
        "  new Function('module', 'exports', res.outputFiles[0].text)(m, m.exports);"
        "  console.log(JSON.stringify(m.exports));"
        "});"
    )
    out = subprocess.check_output(
        ["node", "-e", node_script],
        cwd=frontend_dir,
        text=True,
        encoding="utf-8",
    )
    return json.loads(out)


_FRONTEND = _load_frontend_mock_data()


def test_drift_tracked_metrics():
    """Verify 5 before/after security metrics match (12->0, 4->0, 31->3, 5->0, 3->0)."""
    backend = [m.model_dump(exclude_none=True) for m in MOCK_TRACKED_METRICS]
    assert _FRONTEND["MOCK_TRACKED_METRICS"] == backend


def test_drift_stages_and_durations():
    """Verify all 6 pipeline stages and exact durations match."""
    backend = [s.model_dump(exclude_none=True) for s in MOCK_STAGES]
    assert _FRONTEND["MOCK_STAGES"] == backend


def test_drift_runs_38_to_42():
    """Verify runs #42 down to #38 match in status, commit, branch, durations, and messages."""
    backend = [r.model_dump(exclude_none=True) for r in MOCK_RUNS]
    assert _FRONTEND["MOCK_RUNS"] == backend


def test_drift_kpis_timing_and_summary():
    """Verify KPIs, timing summary (+6m 33s / 7m 05s), tool remediations, and MetricSummary."""
    assert _FRONTEND["MOCK_TIMING_SUMMARY"] == MOCK_TIMING_SUMMARY.model_dump(exclude_none=True)
    assert _FRONTEND["MOCK_KPIS"] == [k.model_dump(exclude_none=True) for k in MOCK_KPIS]
    assert _FRONTEND["MOCK_TOOL_REMEDIATIONS"] == [
        t.model_dump(exclude_none=True) for t in MOCK_TOOL_REMEDIATIONS
    ]
    assert _FRONTEND["MOCK_METRIC_SUMMARY"] == MOCK_METRIC_SUMMARY.model_dump(exclude_none=True)


def test_drift_findings_policies_evidence_and_stage_analysis():
    """Verify findings, policy decisions, evidence artifacts, and stage analysis match."""
    assert _FRONTEND["MOCK_FINDINGS"] == [f.model_dump(exclude_none=True) for f in MOCK_FINDINGS]
    assert _FRONTEND["MOCK_POLICY_DECISIONS"] == [
        p.model_dump(exclude_none=True) for p in MOCK_POLICY_DECISIONS
    ]
    assert _FRONTEND["MOCK_EVIDENCE"] == [e.model_dump(exclude_none=True) for e in MOCK_EVIDENCE]
    assert _FRONTEND["MOCK_STAGE_ANALYSIS"] == [
        a.model_dump(exclude_none=True) for a in MOCK_STAGE_ANALYSIS
    ]

