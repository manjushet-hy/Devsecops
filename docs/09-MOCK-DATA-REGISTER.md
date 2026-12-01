# Mock Data Register

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone B1 / B2 Transition  
> **Status:** Active Tracking of Mock vs. Real Datasets

This register tracks every dummy, sample, and external dataset powering the GateRail dashboard and backend, the components and endpoints consuming it, its future or current real source, its current status (`Mock` or `Real`), and the date it was replaced.

---

## 1. Mock & Real Data Inventory

| Dataset | File | Used By (Pages, Components & Routers) | Future / Current Real Source | Status | Date Replaced |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Aggregated Summary** (`MOCK_METRIC_SUMMARY`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `OverviewPage`, `KpiCard`, `BeforeAfterScrubber`, `RemediationDonutRings`, `LessonsTable`, `GET /api/summary` | Pipeline scanner aggregation worker & database | **Mock** (Static Sample in B1) | Pending Ingestion |
| **Gate Stages & Timings** (`MOCK_STAGES`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `OverviewPage`, `GateRail.tsx`, `BeforeAfterScrubber.tsx`, `GET /api/summary` | GitHub Actions workflow telemetry via GitHub API | **Mock** (Static Sample in B1) | Pending Ingestion |
| **Pipeline Runs History** (`MOCK_RUNS`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `OverviewPage`, `PipelineRunsPage`, `PipelineDurationChart`, `LatestRunsCard`, `GET /api/runs` | GitHub Actions execution database via `GET /api/runs` | **Mock** (Static Sample in B1) | Pending Ingestion |
| **Tracked Security Metrics** (`MOCK_TRACKED_METRICS`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `OverviewPage`, `BeforeAfterScrubber.tsx`, `GET /api/summary` | Aggregated scanner reports (Trivy, Gitleaks, Checkov, ZAP, Kyverno) | **Mock** (Static Sample in B1) | Pending Ingestion |
| **Tool Remediations** (`MOCK_TOOL_REMEDIATIONS`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `OverviewPage`, `RemediationDonutRings.tsx`, `LessonsTable.tsx`, `GET /api/summary` | Delta calculations between baseline and remediated runs | **Mock** (Static Sample in B1) | Pending Ingestion |
| **KPI Metrics** (`MOCK_KPIS`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `OverviewPage`, `KpiCard.tsx`, `GET /api/summary` | Dynamic calculations derived from pipeline executions | **Mock** (Static Sample in B1) | Pending Ingestion |
| **Timing Summary** (`MOCK_TIMING_SUMMARY`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `OverviewPage`, `KpiCard`, `BeforeAfterScrubber`, `GET /api/summary` | Pure function `derivePipelineTimingSummary(baseline, stages)` | **Mock** (Pure Calculation) | Pending Ingestion |
| **Lessons from the Results** (`getLessonsFromResults`) | `frontend/src/content/lessons.ts` | `OverviewPage`, `LessonsTable.tsx` | Qualitative insights repository hydrated with dynamic metrics | **Mock** (Dynamic Template) | Pending Ingestion |
| **Security Findings Catalog** (`MOCK_FINDINGS`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `GET /api/findings`, `FindingsPage`, `FindingCard`, `FixChecklistPage`, `findingService` | Ingested Trivy, Gitleaks, Checkov, ZAP, SonarCloud JSON reports | **Mock** (Frontend M4 Implemented, Live NVD Integrated) | 2026-11-30 (M4) |
| **Kyverno Admission Decisions** (`MOCK_POLICY_DECISIONS`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `GET /api/policy-decisions`, `RuntimePolicyPage`, `policyService`, `AdmissionLogTable` | EKS Kyverno AdmissionReview audit logs via CloudWatch/API | **Mock** (Frontend M6 Implemented) | 2026-11-30 (M6) |
| **Stage Deep Dive Analysis** (`MOCK_STAGE_ANALYSIS`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `GET /api/stage-analysis`, `StageAnalysisPage`, `stageAnalysisService` | Per-tool historical metrics and CI gate outcomes | **Mock** (Frontend M5 Implemented) | 2026-11-30 (M5) |
| **Compliance Evidence Artifacts** (`MOCK_EVIDENCE`) | `frontend/src/services/mockData.ts`, `backend/app/data/sample_data.py` | `GET /api/evidence`, `EvidencePage`, `evidenceService`, `EvidenceTable` | Keyless Cosign OIDC bundles & JSON/HTML scanner reports | **Mock** (Sample Data; Frontend M7 Implemented) | 2026-11-30 (M7) |
| **NVD CVE Reference Database** | `backend/data/nvd/nvd.sqlite` | `GET /api/cves/{cve_id}`, `app.nvd` CLI, `cveService`, `CveDetailModal.tsx` | National Vulnerability Database (NIST) via `fkie-cad/nvd-json-data-feeds` mirror (23,501 real records) | **Real** | 2026-11-30 (Milestone B2/M4) |

> **Attribution:** Data from the National Vulnerability Database (NIST) via the `fkie-cad/nvd-json-data-feeds` mirror, which is not endorsed by NVD. The local data directory (`/backend/data/`) is gitignored.

---

## 2. Transition Architecture & Transport Guidelines

1. **Strict Mock vs. Real Switching**:
   - Controlled strictly by environment variable `VITE_USE_MOCK_DATA`.
   - If `VITE_USE_MOCK_DATA=true` (or unset), `apiClient` routes through mock handlers with a realistic 200ms delay.
   - If `VITE_USE_MOCK_DATA=false`, `apiClient` requests `VITE_API_BASE_URL` (defaulting to `http://localhost:8000`).
2. **No Silent Fallbacks**:
   - If the real backend fails or network drops while `VITE_USE_MOCK_DATA=false`, `apiClient` throws an explicit `ApiError`. It never silently defaults back to mock data.
3. **External Real Datasets (Milestone B2)**:
   - External reference feeds (such as the NVD mirror) are ingested locally into SQLite and accessed in read-only mode by backend routers.

