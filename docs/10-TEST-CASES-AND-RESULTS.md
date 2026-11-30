# Test Cases and Results Register

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M7 (Compliance Evidence Registry & Final Verification)  
> **Status:** All Backend & Frontend Suites Passing (100% Pass Rate, 96% Backend Coverage)

This document serves as the single source of truth for all test specifications, validation fixtures, contract checks, and execution results across both the **FastAPI backend** and **React TypeScript frontend**. It records test cases, assertions, mock data schemas, and real API verification logs.

---

## 1. Executive Testing Summary

| Test Domain | Framework / Runner | Total Test Files | Total Test Cases | Passed | Failed | Execution Time | Coverage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Backend Test Suite** | `pytest 8.3.4` + `pytest-cov 6.0.0` + `httpx` | 2 files (`test_api.py`, `test_nvd.py`) | 53 | 53 | 0 | 0.58s | **96%** |
| **Frontend Test Suite** | `vitest 3.2.7` + `@testing-library/react` | 22 suites | 113 | 113 | 0 | ~17.5s | 100% Pass |
| **Total Test Suite** | Combined Backend & Frontend | **24 files** | **166 tests** | **166** | **0** | **~18.1s** | **100% Pass Rate** |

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

## 3. Backend NVD Ingestion & CVE API Test Suite (`backend/tests/test_nvd.py`)

| Test ID | Test Function Name | What It Proves | Result |
| :--- | :--- | :--- | :--- |
| **TC-NVD-01** | `test_metric_selection_hierarchy` | CVSS v3.1 is prioritized over v3.0, v4.0, and v2 | **PASSED** |
| **TC-NVD-02** | `test_metric_selection_fallback_to_v30_v40_v2` | Deterministic fallback to v3.0, v4.0, or v2 when v3.1 is absent | **PASSED** |
| **TC-NVD-03** | `test_metric_selection_primary_preference` | Primary NVD rating is preferred over Secondary CNA score for the same version | **PASSED** |
| **TC-NVD-04** | `test_metric_selection_no_metrics` | Returns (None, None, None, None) safely when no metrics exist | **PASSED** |
| **TC-NVD-05** | `test_to_row_english_description_selection` | Selects English description when multiple languages are present | **PASSED** |
| **TC-NVD-06** | `test_to_row_cwe_extraction` | Extracts unique, sorted CWE weakness IDs (e.g. CWE-400, CWE-502) | **PASSED** |
| **TC-NVD-07** | `test_to_row_cisa_exploited_flag` | Correctly flags CISA KEV exploitation and extracts date/name | **PASSED** |
| **TC-NVD-08** | `test_id_validation_valid` | Standard CVE identifiers across years (1999–2026) are accepted | **PASSED** |
| **TC-NVD-09** | `test_id_validation_lowercase` | Lowercase CVE inputs are accepted and normalized to uppercase | **PASSED** |
| **TC-NVD-10** | `test_id_validation_too_short` | Rejects sequence numbers shorter than 4 digits with ValueError | **PASSED** |
| **TC-NVD-11** | `test_id_validation_wrong_prefix` | Rejects non-CVE prefixes (GHSA, VULN) with ValueError | **PASSED** |
| **TC-NVD-12** | `test_id_validation_injection_strings` | Rejects SQL injection payloads and path traversal attempts | **PASSED** |
| **TC-NVD-13** | `test_resolve_feed_name_valid` | Resolves year feeds, recent, and modified to standard feed names | **PASSED** |
| **TC-NVD-14** | `test_resolve_feed_name_refuses_all` | Explicitly refuses 'all' feed option with helpful message | **PASSED** |
| **TC-NVD-15** | `test_resolve_feed_name_invalid_year_or_text` | Rejects out-of-range years (<1999 or future) and unknown strings | **PASSED** |
| **TC-NVD-16** | `test_loader_successful_import` | Successfully imports a valid in-memory .xz archive fixture into SQLite | **PASSED** |
| **TC-NVD-17** | `test_loader_idempotent_reimport` | Re-importing the same feed archive updates rows without duplicating | **PASSED** |
| **TC-NVD-18** | `test_loader_corrupt_file` | Detects corrupt .xz archives and raises clean ValueError | **PASSED** |
| **TC-NVD-19** | `test_loader_missing_file` | Raises FileNotFoundError when archive path does not exist | **PASSED** |
| **TC-NVD-20** | `test_loader_wrong_structure` | Detects archives missing 'cve_items' and raises ValueError | **PASSED** |
| **TC-NVD-21** | `test_loader_offline_network_failure` | Mocks network failure: raises ConnectionError with friendly message (NO NETWORK) | **PASSED** |
| **TC-NVD-22** | `test_loader_404_not_found` | Mocks HTTP 404: raises FileNotFoundError with friendly message (NO NETWORK) | **PASSED** |
| **TC-NVD-23** | `test_repository_read_only_and_not_found` | Querying missing DB or missing CVE returns None without crashing | **PASSED** |
| **TC-NVD-24** | `test_repository_stats` | Accurately aggregates total count, severity breakdown, and KEV counts | **PASSED** |
| **TC-NVD-25** | `test_cli_lookup_success` | CLI lookup prints formatted key-value pairs for found CVE | **PASSED** |
| **TC-NVD-26** | `test_cli_lookup_not_found` | CLI lookup exits with code 1 and advice when CVE is missing | **PASSED** |
| **TC-NVD-27** | `test_cli_stats` | CLI stats prints summary table of indexed CVEs | **PASSED** |
| **TC-NVD-28** | `test_cli_load` | CLI load successfully invokes download, parse, and save pipeline | **PASSED** |
| **TC-NVD-29** | `test_cli_main_help_and_errors` | CLI main prints usage on empty args and exits on unknown command | **PASSED** |
| **TC-NVD-30** | `test_cve_endpoint_found` | `GET /api/cves/{cve_id}` returns 200 with CveDetail model | **PASSED** |
| **TC-NVD-31** | `test_cve_endpoint_lowercase_accepted` | `GET /api/cves/cve-2021-44228` accepts lowercase and returns 200 | **PASSED** |
| **TC-NVD-32** | `test_cve_endpoint_not_found_404` | `GET /api/cves/{cve_id}` returns 404 with helpful guidance when absent | **PASSED** |
| **TC-NVD-33** | `test_cve_endpoint_invalid_422` | `GET /api/cves/{cve_id}` returns 422 for malformed or non-CVE IDs | **PASSED** |
| **TC-NVD-34** | `test_cve_endpoint_sql_injection_rejected` | URL path SQL injection attempts are safely rejected with 422 | **PASSED** |
| **TC-NVD-35** | `test_type_guards_and_empty_inputs` | Asserts non-string inputs and empty row saves are handled gracefully | **PASSED** |
| **TC-NVD-36** | `test_download_feed_existing_file` | `download_feed` immediately returns when archive already exists | **PASSED** |
| **TC-NVD-37** | `test_download_feed_http_error_500` | HTTP 500 error raises RuntimeError with status code | **PASSED** |
| **TC-NVD-38** | `test_parse_feed_archive_bare_list_and_invalid_items` | Bare list root parsed; non-list cve_items rejected with ValueError | **PASSED** |
| **TC-NVD-39** | `test_cli_error_branches` | CLI error paths (empty feeds, invalid feeds, download/parse errors) exit with code 1 | **PASSED** |
| **TC-NVD-40** | `test_cli_main_dispatch` | Verifies `main()` dispatch for load, lookup, stats, and missing arguments | **PASSED** |
| **TC-NVD-41** | `test_cve_real_data_2021_log4shell` | Real Log4Shell ground-truth assertions (score 10.0, CRITICAL, V31, CWE-502, KEV true, refs >= 100) | **PASSED** |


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
| `src/pages/PipelineRuns/__tests__/PipelineRunsPage.test.tsx` | Pipeline Runs Page & Stage Details | 5 | **PASSED** | Asynchronous hydration, outcome pill filtering (Passed vs Failed), branch search, 6-stage details expansion, Log4Shell failure remediation advice, and error retry flow. |
| `src/pages/Findings/__tests__/FindingsPage.test.tsx` | Findings Catalog & Live NVD Modal | 6 | **PASSED** | Asynchronous loading, tool pill filtering (Trivy, Gitleaks, Checkov, SonarCloud, ZAP), severity filtering, search, live NVD intelligence modal trigger, and error recovery. |
| `src/pages/FixChecklist/__tests__/FixChecklistPage.test.tsx` | Fix Checklist & Persistent Progress | 4 | **PASSED** | Asynchronous hydration, P0/P1/P2 priority grouping, completion progress bar calculation, checkbox toggling, Show Open Only filter, and reset to defaults. |
| `src/pages/StageAnalysis/__tests__/StageAnalysisPage.test.tsx` | Stage Analysis & Tool Deep Dives | 5 | **PASSED** | Asynchronous loading skeleton, 7-tool tab switching, Checkov remaining backlog visualization, ?tool= URL deep-linking, and error recovery flow. |
| `src/utils/__tests__/policyEvaluator.test.ts` | Kyverno Policy Evaluator & YAML Generator | 8 | **PASSED** | Validates all 4 Kyverno policies individually (signature, registry, non-root UID, privilege escalation), combined rejections, and Pod YAML formatting. |
| `src/pages/RuntimePolicy/__tests__/RuntimePolicyPage.test.tsx` | Runtime Policy Page & Admission Log | 6 | **PASSED** | Asynchronous loading skeletons, KPI indicators, 5 preset switches, interactive toggle re-evaluations, Pod YAML manifest preview toggle, and decision log outcome filtering. |
| `src/pages/Evidence/__tests__/EvidencePage.test.tsx` | Compliance Evidence & Audit Registry | 6 | **PASSED** | Asynchronous loading skeletons, 4 KPI indicators, 7 official artifact rows, search filtering, category pill filtering, raw payload inspector modal, and error recovery flow. |
| **Total Frontend** | **22 Test Suites** | **113 Tests** | **ALL PASSED** | **100% Pass Rate** |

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
