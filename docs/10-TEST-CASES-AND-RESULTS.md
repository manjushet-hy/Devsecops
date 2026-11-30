# Test Cases and Results Register

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone B1 (Contract-First FastAPI Backend & Real Verification)  
> **Status:** All Backend & Frontend Suites Passing (100% Pass Rate)

This document serves as the single source of truth for all test specifications, validation fixtures, contract checks, and execution results across both the **FastAPI backend** and **React TypeScript frontend**. It records test cases, assertions, mock data schemas, and real API verification logs.

---

## 1. Executive Testing Summary

| Test Domain | Framework / Runner | Total Test Files | Total Test Cases | Passed | Failed | Execution Time |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Backend API Contracts** | `pytest 8.3.4` + `httpx` / `starlette.TestClient` | 1 file (`test_api.py`) | 12 | 12 | 0 | 0.06s |
| **Frontend Unit & Integration** | `vitest 3.2.7` + `@testing-library/react` | 15 suites | 73 | 73 | 0 | ~5.3s |
| **Total Test Suite** | Combined Backend & Frontend | **16 files** | **85 tests** | **85** | **0** | **~5.4s** |

---

## 2. Backend API Test Suite (`backend/tests/test_api.py`)

The backend test suite validates that every FastAPI endpoint conforms strictly to the Pydantic schemas in `backend/app/models/schemas.py`, responds with HTTP 200/404 as expected, and enforces strict CORS policy.

| Test ID | Endpoint / Scenario | HTTP Method | Target Schema | Key Assertions | Execution Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-BE-01** | `/api/health` | `GET` | `HealthResponse` | Status 200; `status="ok"`, `service="gaterail-backend"`, `version="1.0.0"`, `mode="static sample data"`, ISO timestamp present. | **PASSED** (0.01s) |
| **TC-BE-02** | `/api/summary` | `GET` | `MetricSummary` | Status 200; 4 KPIs, 6 stages, 5 tracked metrics, 5 tool remediations; headline `totalTracked=55`, `totalEliminated=52`, `percentage=94.5%`; latestRun #42. | **PASSED** (0.01s) |
| **TC-BE-03** | `/api/runs` | `GET` | `List[Run]` | Status 200; exactly 5 runs returned (#42 to #38); run #42 passed, run #41 failed at stage index 2, run #38 baseline with failedStageIndex -2. | **PASSED** (0.01s) |
| **TC-BE-04** | `/api/runs/42` | `GET` | `Run` | Status 200; run #42 attributes match: `status="Passed"`, `commitHash="a7c92e1"`, `branch="main"`, `failedStageIndex=-1`. | **PASSED** (0.01s) |
| **TC-BE-05** | `/api/runs/41` | `GET` | `Run` | Status 200; run #41 failure attributes match: `status="Failed"`, `failedStageIndex=2`, `failedAt="Trivy (Container CVE)"`. | **PASSED** (0.01s) |
| **TC-BE-06** | `/api/runs/999` (404 Case) | `GET` | `HTTPException` | Status 404; JSON response contains descriptive detail: `"Run #999 not found in execution history"`. | **PASSED** (0.01s) |
| **TC-BE-07** | `/api/findings` | `GET` | `List[Finding]` | Status 200; 8 findings returned; severities include Critical, High, Medium, Low; status values include Open, Remediated. | **PASSED** (0.01s) |
| **TC-BE-08** | `/api/policy-decisions`| `GET` | `List[PolicyDecision]` | Status 200; 5 Kyverno admission decisions returned; all `enforcedBy="Kyverno"`; contains both `Allowed` and `Blocked` decisions. | **PASSED** (0.01s) |
| **TC-BE-09** | `/api/evidence` | `GET` | `List[EvidenceItem]` | Status 200; 5 compliance evidence artifacts returned; includes Cosign signatures, Trivy SARIF report, Checkov IaC JSON, ZAP HTML, and Kyverno audit log. | **PASSED** (0.01s) |
| **TC-BE-10** | `/api/stage-analysis` | `GET` | `List[ToolAnalysis]` | Status 200; 7 tool analyses returned (Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, ZAP); includes pass rates, durations, common mistakes, and guidance. | **PASSED** (0.01s) |
| **TC-BE-11** | CORS Preflight (Allowed) | `OPTIONS` | Preflight Header | Status 200; preflight from `http://localhost:5173` returns `access-control-allow-origin: http://localhost:5173`. | **PASSED** (0.01s) |
| **TC-BE-12** | CORS Preflight (Disallowed) | `OPTIONS` | Preflight Header | Request from unauthorized origin (`http://malicious-site.com`) does not receive matching allow-origin header. | **PASSED** (0.01s) |

---

## 3. Frontend Unit & Integration Test Suites

Frontend tests are executed with Vitest and React Testing Library in a headless JSDOM environment.

| Test File | Test Suite Focus | Test Cases | Status | Key Verifications |
| :--- | :--- | :--- | :--- | :--- |
| `src/services/__tests__/api.test.ts` | API Transport & Switching | 8 | **PASSED** | Mock vs real switching via `VITE_USE_MOCK_DATA`; no silent fallback; network errors throw explicit `ApiError`; 404 handling. |
| `src/utils/__tests__/contrast.test.ts` | WCAG 2.1 AA Contrast Ratios | 31 | **PASSED** | Programmatic verification of all gradient tokens (blue, emerald, cyan, orange-red, amber) in light/dark modes (text >= 4.5:1, bold >= 3:1). |
| `src/utils/__tests__/pipelineTime.test.ts` | Pipeline Timing Pure Functions | 4 | **PASSED** | Duration formatting (seconds -> mm:ss), baseline delta accumulation, and gate overhead calculation. |
| `src/hooks/__tests__/useAsync.test.ts` | Asynchronous Data Hook | 2 | **PASSED** | Initial loading state transition, successful data resolution, error capture without component unmount crash. |
| `src/pages/Overview/__tests__/OverviewPage.test.tsx` | Overview Dashboard Page | 3 | **PASSED** | Asynchronous hydration from services, KPI card rendering, lessons table accordion expansion. |
| `src/components/mission-control/__tests__/GateRail.test.tsx` | GateRail Interactive Rail | 5 | **PASSED** | 6 gate nodes rendering, stage selection chip toggle, Replay animation state transitions, run time counter display. |
| `src/components/mission-control/__tests__/BeforeAfterScrubber.test.tsx` | Before/After Scrubber | 4 | **PASSED** | Slider drag range (0% to 100%), metric interpolation across 5 security categories, headline summary calculation. |
| `src/components/charts/__tests__/PipelineDurationChart.test.tsx` | Pipeline Duration Chart | 3 | **PASSED** | Area chart rendering, filter buttons (All / Passed / Failed), screen reader accessible data table fallback. |
| `src/components/layout/__tests__/CommandPalette.test.tsx` | Global Command Palette | 1 | **PASSED** | Ctrl+K open/close toggle, fuzzy search filtering, route selection dispatch. |
| `src/components/common/__tests__/KpiCard.test.tsx` | Metric KPI Cards | 1 | **PASSED** | Gradient backgrounds, count-up animation formatting, accessibility tooltip trigger. |
| `src/components/common/__tests__/SeverityBadge.test.tsx` | Severity Indicators | 4 | **PASSED** | High-contrast badges for Critical, High, Medium, Low, Info severities with distinct icons. |
| `src/components/common/__tests__/SampleDataBadge.test.tsx` | Data Provenance Badge | 1 | **PASSED** | Renders "Sample Data" banner with informative tooltip explaining static demo nature. |
| `src/components/common/__tests__/SkeletonLoader.test.tsx` | Shimmer Loading Placeholders | 2 | **PASSED** | Accessible `role="status"`, `aria-busy="true"`, correct line counts and variants. |
| `src/components/common/__tests__/EmptyState.test.tsx` | Zero-State Component | 2 | **PASSED** | Renders no-results icon, explanatory text, and optional action button. |
| `src/components/common/__tests__/ErrorState.test.tsx` | Error State Component | 2 | **PASSED** | Renders error icon, failure description, and retry callback execution. |
| **Total Frontend** | **15 Test Suites** | **73 Tests** | **ALL PASSED** | **100% Pass Rate** |

---

## 4. Live Backend Probe & Verification Results

When `VITE_USE_MOCK_DATA=false` and `VITE_API_BASE_URL=http://localhost:8000`, the frontend connects directly to the FastAPI backend. Live probe execution log:

```text
Target: http://127.0.0.1:8000
Server: uvicorn 0.34.0 (FastAPI 0.115.8, Python 3.11.9)

[PROBE 1] GET /api/health
Response: 200 OK
Body: {"status":"ok","service":"gaterail-backend","version":"1.0.0","timestamp":"2026-11-23T03:45:04.054153+00:00","mode":"static sample data"}

[PROBE 2] GET /api/summary
Response: 200 OK
Headline Total Eliminated: 52 of 55 (94.5%)
KPI Count: 4
Stages Count: 6

[PROBE 3] GET /api/runs
Response: 200 OK
Total Runs: 5 (#42 down to #38)
Latest Run (#42) Status: Passed
Duration: 7m 05s

[PROBE 4] GET /api/runs/42
Response: 200 OK
Run Message: "All six gates passed. The image was signed and admitted."
```

---

## 5. Mock Data Register & Inventory Reference

The mock and sample data inventory powering the dashboard is formally cataloged below:

| Dataset | Backend Endpoint | Frontend Type / Model | Ground-Truth Baseline | Remediated Value | Delta / Elimination |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Critical CVEs** | `/api/summary` (trackedMetrics[0]) | `TrackedMetric` | 12 | 0 | 12 eliminated (100%) |
| **Leaked Secrets** | `/api/summary` (trackedMetrics[1]) | `TrackedMetric` | 4 | 0 | 4 eliminated (100%) |
| **IaC Misconfigurations** | `/api/summary` (trackedMetrics[2]) | `TrackedMetric` | 31 | 3 | 28 eliminated (90.3%) |
| **ZAP DAST Alerts** | `/api/summary` (trackedMetrics[3]) | `TrackedMetric` | 5 | 0 | 5 eliminated (100%) |
| **Unsigned Deployments**| `/api/summary` (trackedMetrics[4]) | `TrackedMetric` | 3 | 0 | 3 eliminated (100%) |
| **Total Issues** | `/api/summary` (headline) | `HeadlineSummary` | **55 total** | **3 remaining** | **52 eliminated (94.5%)** |
| **Pipeline Duration** | `/api/summary` (timing) | `PipelineTimingSummary` | 32s (baseline) | 7m 05s (run #42) | +6m 33s gate overhead |
