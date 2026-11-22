# Mock Data Register

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M2 (Services Layer & Mock Contracts)

This register tracks every dummy and sample dataset powering the GateRail dashboard, the components and pages consuming it, its future live backend source, and its transition status.

---

## 1. Mock Data Inventory

| Dataset | Source File | Consumed By (Pages & Components) | Future Real Source | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Aggregated Summary** (`MOCK_METRIC_SUMMARY`) | `frontend/src/services/mockData.ts` | `summaryService.ts` ➔ `OverviewPage`, `KpiCard`, `BeforeAfterScrubber`, `RemediationDonutRings`, `LessonsTable` | FastAPI `GET /api/summary` aggregating scanner outputs | **Implemented (Mock Service)** |
| **Gate Stages & Timings** (`MOCK_STAGES`) | `frontend/src/services/mockData.ts` | `summaryService.ts` ➔ `OverviewPage`, `GateRail.tsx`, `BeforeAfterScrubber.tsx` | GitHub Actions step durations via `GET /api/summary` & `GET /api/runs/{id}` | **Implemented (Mock Service)** |
| **Pipeline Runs History** (`MOCK_RUNS`) | `frontend/src/services/mockData.ts` | `runService.ts` ➔ `OverviewPage`, `PipelineRunsPage`, `PipelineDurationChart`, `LatestRunsCard`, `GateRail` | PostgreSQL/DynamoDB workflow execution database via FastAPI `GET /api/runs` | **Implemented (Mock Service)** |
| **Tracked Security Metrics** (`MOCK_TRACKED_METRICS`) | `frontend/src/services/mockData.ts` | `summaryService.ts` ➔ `OverviewPage`, `BeforeAfterScrubber.tsx` | Aggregated scanner reports (Trivy, Gitleaks, Checkov, ZAP, Kyverno) via `GET /api/summary` | **Implemented (Mock Service)** |
| **Tool Remediations** (`MOCK_TOOL_REMEDIATIONS`) | `frontend/src/services/mockData.ts` | `summaryService.ts` ➔ `OverviewPage`, `RemediationDonutRings.tsx`, `LessonsTable.tsx` | Calculated vulnerability resolution delta via `GET /api/summary` | **Implemented (Mock Service)** |
| **KPI Metrics** (`MOCK_KPIS`) | `frontend/src/services/mockData.ts` | `summaryService.ts` ➔ `OverviewPage`, `KpiCard.tsx` | Dynamic KPI calculations via `GET /api/summary` | **Implemented (Mock Service)** |
| **Timing Summary** (`MOCK_TIMING_SUMMARY`) | `frontend/src/services/mockData.ts` | `summaryService.ts` ➔ `OverviewPage`, `KpiCard`, `BeforeAfterScrubber`, `LessonsTable` | Derived via pure function `derivePipelineTimingSummary(baseline, stages)` | **Implemented (Pure Function)** |
| **Lessons from the Results** (`getLessonsFromResults`) | `frontend/src/content/lessons.ts` | `OverviewPage`, `LessonsTable.tsx` | Qualitative insights repository hydrated with dynamic figures from `GET /api/summary` | **Implemented (Dynamic Content)** |
| **Security Findings Catalog** | `frontend/src/data/findingsData.ts` (Planned M4) | `FindingsPage`, `FixChecklistPage` | Trivy, Gitleaks, Checkov, ZAP, SonarCloud JSON reports via `GET /api/findings` | **Pending (M4)** |
| **Kyverno Admission Decisions** | `frontend/src/data/policyData.ts` (Planned M6) | `RuntimePolicyPage` | Kubernetes Kyverno AdmissionReview audit logs via `GET /api/policy-decisions` | **Pending (M6)** |
| **Stage Deep Dive Analysis** | `frontend/src/data/stageAnalysisData.ts` (Planned M5) | `StageAnalysisPage` | Per-tool historical metrics via `GET /api/stage-analysis` | **Pending (M5)** |
| **Compliance Evidence Artifacts** | `frontend/src/data/evidenceData.ts` (Planned M7) | `EvidencePage` | AWS S3/ECR Cosign signature artifacts & SARIF files via `GET /api/evidence` | **Pending (M7)** |

---

## 2. Transition Architecture & Transport Guidelines

1. **Strict Mock vs. Real Switching**:
   - Controlled strictly by environment variable `VITE_USE_MOCK_DATA`.
   - If `VITE_USE_MOCK_DATA=true` (or unset), `apiClient` routes through mock handlers with a realistic 200ms delay.
   - If `VITE_USE_MOCK_DATA=false`, `apiClient` requests `VITE_API_BASE_URL` (defaulting to `http://localhost:8000`).
2. **No Silent Fallbacks**:
   - If the real backend fails or network drops while `VITE_USE_MOCK_DATA=false`, `apiClient` throws an explicit `ApiError`. It never silently defaults back to mock data.
3. **Dev-Only Simulation**:
   - `?simulate=loading`: Keeps async promises pending to visually review loading states and skeleton loaders.
   - `?simulate=error`: Throws an intentional network failure error to test error alert boxes and retry recovery flows.
