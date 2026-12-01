# Test Cases and Results Register

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** End-to-End Audit & E2E Hardening  
> **Protocol:** [`13-DOCS-PROTOCOL.md`](13-DOCS-PROTOCOL.md)  
> **Status:** All Backend, Contract Drift, Frontend Unit, Playwright E2E (Mock & Real), Axe WCAG (42 scans), and Docs Checks Passing

This document serves as the single source of truth for all test specifications, validation fixtures, contract drift checks, end-to-end browser tests, accessibility audits, and execution results across GateRail.

---

## 1. Executive Testing Summary

| Test Domain | Framework / Runner | Scope / Files | Test Cases | Passed | Failed | Coverage / Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Backend Test Suite** | `pytest 9.2.0` + `pytest-cov 7.1.0` + `httpx` | 3 files (`test_api.py`, `test_contract_drift.py`, `test_nvd.py`) | **61** | **61** | **0** | **97% total statement coverage** (`543` stmts, `19` missed) |
| **Frontend Unit Suite** | `vitest 5.1.2` + `@vitest/coverage-v8` + RTL | 22 suites (`*.test.ts` / `*.test.tsx`) | **113** | **113** | **0** | **74.96% stmts / 75.46% lines** V8 coverage across `src/` |
| **Playwright E2E (Mock Mode)** | `@playwright/test 1.65.1` (Chromium) | `e2e/app.spec.ts` (`VITE_USE_MOCK_DATA=true`) | **7** | **7** | **0** | All 7 routes, persistence, `Ctrl+K`, bell, KPIs, replay, slider, `?simulate=` |
| **Playwright E2E (Real Mode)** | `@playwright/test 1.65.1` (Chromium) | `e2e/app.spec.ts` (`VITE_USE_MOCK_DATA=false` + Uvicorn) | **8** | **8** | **0** | Live FastAPI integration + live NIST NVD CVE-2021-44228 lookup |
| **Accessibility Audit** | `@axe-core/playwright 4.14.1` | `e2e/accessibility.spec.ts` | **42 scans** | **42** | **0** | 7 routes × 2 themes (light/dark) × 3 widths (1440/768/390px); 0 disabled rules |
| **Responsive Screenshots** | `@playwright/test 1.65.1` | `e2e/screenshots.spec.ts` | **21 PNGs** | **21** | **0** | Saved to `test-results/screenshots/` |
| **Docs Integrity Script** | Python (`scripts/verify_docs.py`) | All non-ignored repo `.md` files | **26 MD** | **26** | **0** | 0 broken links, 0 `file://` URLs, 0 unlisted docs, 0 placeholders |

> **Lowest-Covered Backend Files (`pytest-cov`):**
> - `backend/app/nvd/loader.py` — **90%** (missing lines: `96, 186-194, 197, 203, 223`, live NIST network download stream loops intentionally mocked offline)
> - `backend/app/main.py` — **94%** (line `53`, `__main__` Uvicorn runner block)
> - `backend/app/nvd/repository.py` — **94%** (lines `90-92, 147-148`, defensive error/close fallbacks)
> - `backend/app/config.py` — **95%** (line `30`, empty origin string fallback)
> *(All router files, Pydantic schema files, and `sample_data.py` are at **100%** statement coverage.)*

---

## 2. Backend API & Hostile Input Suite (`backend/tests/test_api.py` — 15 Tests)

| Test ID | Endpoint / Scenario | HTTP Method | Target Schema | Key Assertions | Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-BE-01** | `/api/health` | `GET` | `HealthResponse` | Status 200; `status="ok"`, `service="gaterail-backend"`, `version="1.0.0"`, `mode="static sample data"`, ISO timestamp present. | **PASSED** |
| **TC-BE-02** | `/api/summary` | `GET` | `MetricSummary` | Status 200; 4 KPIs, 6 stages, 5 tracked metrics, 5 tool remediations; `totalTracked=55`, `totalEliminated=52`, `percentage=94.5%`; latestRun #42. | **PASSED** |
| **TC-BE-03** | `/api/runs` | `GET` | `List[Run]` | Status 200; 5 runs (#42 to #38); #42 passed, #41 failed at stage index 2, #38 baseline (`failedStageIndex=-2`). | **PASSED** |
| **TC-BE-04** | `/api/runs/42` | `GET` | `Run` | Status 200; `status="Passed"`, `commitHash="a7c92e1"`, `branch="main"`, `failedStageIndex=-1`. | **PASSED** |
| **TC-BE-05** | `/api/runs/41` | `GET` | `Run` | Status 200; `status="Failed"`, `failedStageIndex=2`, `failedAt="Trivy (Container CVE)"`. | **PASSED** |
| **TC-BE-06** | `/api/runs/999` (404 Case) | `GET` | `HTTPException` | Status 404; detail `"Run #999 not found in execution history"`. | **PASSED** |
| **TC-BE-07** | `/api/findings` | `GET` | `List[Finding]` | Status 200; 8 findings covering Critical/High/Medium/Low and Open/Remediated. | **PASSED** |
| **TC-BE-08** | `/api/policy-decisions` | `GET` | `List[PolicyDecision]` | Status 200; 5 Kyverno admission decisions (`Allowed` & `Blocked`). | **PASSED** |
| **TC-BE-09** | `/api/evidence` | `GET` | `List[EvidenceItem]` | Status 200; 7 sample reports (Cosign, Trivy JSON, Checkov JSON, SonarCloud, ZAP HTML, Gitleaks, Kyverno policy report). | **PASSED** |
| **TC-BE-10** | `/api/stage-analysis` | `GET` | `List[ToolAnalysis]` | Status 200; 7 tool analyses (Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, ZAP). | **PASSED** |
| **TC-BE-11** | CORS Preflight (Allowed) | `OPTIONS` | Preflight Header | Status 200; origin `http://localhost:5173` returns matching `access-control-allow-origin`. | **PASSED** |
| **TC-BE-12** | CORS Preflight (Disallowed) | `OPTIONS` | Preflight Header | Disallowed origin `http://malicious-site.com` receives no matching allow-origin header. | **PASSED** |
| **TC-BE-13** | CORS Actual `GET` Origin Check | `GET` | CORS Header | `http://localhost:5173` accepted; `https://evil.example.com` receives no allow-origin header. | **PASSED** |
| **TC-BE-14** | Hostile `/api/runs/{id}` Inputs | `GET` | Error Handling | Very long numeric ID (`9`×100 -> 404), non-numeric/SQL injection strings, path traversal strings (`..%2F..%2Fetc%2Fpasswd`) safely rejected (404/422, no 500). | **PASSED** |
| **TC-BE-15** | Hostile `/api/cves/{id}` Inputs | `GET` | Error Handling | Very long IDs (`CVE-2021-`+`9`×500), SQLi payloads (`CVE-2021-44228' OR 1=1`), traversal strings safely rejected with `422` or `404` (no 500). | **PASSED** |

---

## 3. Contract Drift Parity Suite (`backend/tests/test_contract_drift.py` — 5 Tests)

Evaluates `frontend/src/services/mockData.ts` directly via Vite's `esbuild` bundler in memory and asserts 1:1 structural and numerical equality against `backend/app/data/sample_data.py`:

| Test ID | Function Name | Verified Invariants | Result |
| :--- | :--- | :--- | :--- |
| **TC-DRIFT-01** | `test_drift_tracked_metrics` | Critical CVEs (`12 -> 0`), Secrets (`4 -> 0`), Misconfigurations (`31 -> 3`), ZAP High Alerts (`5 -> 0`), Unsigned Images Deployed (`3 -> 0`). | **PASSED** |
| **TC-DRIFT-02** | `test_drift_stages_and_durations` | Exact 6 stage IDs, labels, tool names, and durations summing to `+6m 33s` (`393s`) overhead and `7m 05s` (`425s`) total. | **PASSED** |
| **TC-DRIFT-03** | `test_drift_runs_38_to_42` | Verbatim equality on runs `#42` down to `#38` (`status`, `durationSeconds`, `failedStageIndex`, `stages`). | **PASSED** |
| **TC-DRIFT-04** | `test_drift_kpis_timing_and_summary` | Exact `MOCK_KPIS` (`changeText` & labels), `BASELINE_SECONDS`, `OVERHEAD_SECONDS`, and `MOCK_SUMMARY` headline (`52` of `55`, `94.5%`). | **PASSED** |
| **TC-DRIFT-05** | `test_drift_findings_policies_evidence_and_stage_analysis` | Full verbatim equality on all 8 findings, 5 policy decisions, 7 evidence items, and 7 stage analyses. | **PASSED** |

---

## 4. Backend NVD Ingestion & CVE API Suite (`backend/tests/test_nvd.py` — 41 Tests)

All 41 unit and integration tests pass cleanly without live external network requests (`TC-NVD-01` through `TC-NVD-41`), covering CVSS v3.1/v3.0/v4.0/v2 hierarchy selection, Primary vs. Secondary preference, CWE extraction, CISA KEV flags, strict regex validation (`1999–2026` + injection guards), `.json.xz` parsing, idempotent SQLite upserts, offline HTTP error handling, CLI commands (`load`, `lookup`, `stats`), and real Log4Shell (`CVE-2021-44228`) ground-truth assertions (`10.0 CRITICAL`, `CWE-502`, KEV active).

---

## 5. Frontend Unit & Integration Suites (22 Suites, 113 Tests)

| Test File | Test Cases | Status | Key Verifications |
| :--- | :--- | :--- | :--- |
| `src/services/__tests__/api.test.ts` | 8 | **PASSED** | Mock vs real switching via `VITE_USE_MOCK_DATA`; zero silent fallback; explicit `ApiError`; 404 checks. |
| `src/utils/__tests__/contrast.test.ts` | 31 | **PASSED** | Programmatic WCAG AA contrast ratios across light & dark color tokens. |
| `src/utils/__tests__/pipelineTime.test.ts` | 4 | **PASSED** | Stage duration summation, baseline delta (`32s -> 7m 05s`), and `+6m 33s` overhead derivation. |
| `src/utils/__tests__/policyEvaluator.test.ts` | 8 | **PASSED** | All 4 Kyverno admission rules individually & combined + Kubernetes Pod YAML serializer. |
| `src/hooks/__tests__/useAsync.test.ts` | 2 | **PASSED** | Loading, resolution, and error recovery lifecycle. |
| `src/components/common/__tests__/*` (6 suites) | 12 | **PASSED** | `Button`/`KpiCard`, `SeverityBadge`, `SampleDataBadge`, `SkeletonLoader`, `EmptyState`, `ErrorState`. |
| `src/components/charts/__tests__/PipelineDurationChart.test.tsx` | 3 | **PASSED** | Duration trend chart render, filter toggles, and accessible screen-reader table. |
| `src/components/gate-rail/__tests__/GateRail.test.tsx` | 5 | **PASSED** | All 6 gate stages, Run #42 full pass replay, and Run #41 Trivy halt + skipped downstream gates. |
| `src/components/gate-rail/__tests__/BeforeAfterScrubber.test.tsx` | 4 | **PASSED** | Interactive slider interpolation (0%–100%), headline counts, and `+6m 33s` timing pill. |
| `src/components/layout/__tests__/CommandPalette.test.tsx` | 1 | **PASSED** | `Ctrl+K` filtering and navigation action dispatch. |
| `src/pages/overview/__tests__/OverviewPage.test.tsx` | 3 | **PASSED** | Async hydration, error retry, and lessons table viva accordions. |
| `src/pages/pipeline-runs/__tests__/PipelineRunsPage.test.tsx` | 5 | **PASSED** | Outcome pill filters, branch/commit search, 6-stage details expansion, and error retry. |
| `src/pages/findings/__tests__/FindingsPage.test.tsx` | 6 | **PASSED** | Multi-tool pill filters, severity/status filters, search, and live NVD modal integration. |
| `src/pages/fix-checklist/__tests__/FixChecklistPage.test.tsx` | 4 | **PASSED** | P0/P1/P2 urgency grouping, progress bar updates, open-only filter, and error retry. |
| `src/pages/stage-analysis/__tests__/StageAnalysisPage.test.tsx` | 5 | **PASSED** | 7-tool tabs, Checkov remaining backlog bar, `?tool=` deep-linking, and error retry. |
| `src/pages/runtime-policy/__tests__/RuntimePolicyPage.test.tsx` | 6 | **PASSED** | 5 attack presets, live Cosign toggle evaluation, Pod YAML preview, and admission log filter. |
| `src/pages/evidence/__tests__/EvidencePage.test.tsx` | 6 | **PASSED** | 4 KPI cards, 7 audit rows, category filters, payload inspector modal, and error retry. |
| **Total Frontend Unit Tests** | **113** | **ALL PASSED** | **22 suites, 0 failed (`@vitest/coverage-v8`: 74.96% Stmts, 75.46% Lines)** |

---

## 6. Playwright E2E & Accessibility Suites (`frontend/e2e/`)

### 6.1 End-to-End Functional Verification (`e2e/app.spec.ts`)
Executed against Playwright headless Chromium with cross-platform `webServer` launching Uvicorn (`127.0.0.1:18000`) and Vite (`127.0.0.1:15173`):
1. **All 7 routes** (`/`, `/runs`, `/findings`, `/checklist`, `/stages`, `/policy`, `/evidence`): verified exact tab title (`<Page> · GateRail`), breadcrumb, `<h1>`, populated content, and zero console/page errors.
2. **Sidebar & Theme Persistence**: collapsed sidebar state (`w-20`) and dark mode class (`dark` on `<html>`) persist across `page.reload()`.
3. **Command Palette (`Ctrl+K`)**: opens dialog, filters typing, navigates to target view, closes on `Escape`, and returns keyboard focus to the trigger control.
4. **Notification Bell**: toggles alert dropdown with failed run context.
5. **Overview Core Mechanics**: validates KPI figures, `+6m 33s` gate overhead pill, Gate Rail replay on **#42** (`Passed`) and **#41** (stops at `Trivy`), and Before/After slider changing rendered numbers (`52 of 55` vs `0 of 55`).
6. **Simulation Query Modes**: verifies `?simulate=loading` renders skeleton loaders (`role="status"` / `aria-busy="true"`) and `?simulate=error` displays the error boundary whose Retry button clears the flag and recovers content.
7. **Keyboard Navigation**: verifies tab/enter keyboard movement across sidebar items.
8. **Real Backend Mode (`PW_API_MODE=real`)**: 8/8 passing including live `GET /api/cves/CVE-2021-44228` inspection inside the Findings NVD modal.

### 6.2 Accessibility Audit (`e2e/accessibility.spec.ts`) & Visual Screenshots (`e2e/screenshots.spec.ts`)
- `@axe-core/playwright` scanned all **7 routes × 2 themes (`light`, `dark`) × 3 viewport widths (`1440`, `768`, `390px`) = 42 scans**: **0 violations** across WCAG 2.0/2.1 A/AA tags after remediating dark variant configuration, small-text contrast, interactive row semantics, heading hierarchy, and switch labeling.
- `e2e/screenshots.spec.ts` captured all **21 full-page PNGs** into `test-results/screenshots/` (`<page>-light.png`, `<page>-dark.png`, `<page>-mobile.png`).
