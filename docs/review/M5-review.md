# Milestone M5 Review Pack: Pipeline Stage Analysis View

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Milestone:** M5 (Pipeline Stage Analysis View per Tool)  
> **Status:** Completed, verified, and ready for commit  
> **Date:** 2026-11-30  

---

## 1. Goal of the Milestone
Deliver the production-grade **Pipeline Stage Analysis** view (`/stages`), replacing the milestone scaffold placeholder. The view provides a deep-dive audit across all 7 security tools (Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, and OWASP ZAP) with automated gate enforcement rules, visual before-and-after vulnerability comparisons, historical scan pass rates, and developer mistake prevention advice.

---

## 2. Files Changed & Purpose

| File | Purpose |
| :--- | :--- |
| `frontend/src/services/mockData.ts` | Added `MOCK_STAGE_ANALYSIS` (7 tools) matching `backend/app/data/sample_data.py`. |
| `frontend/src/services/stageAnalysisService.ts` | Stage analysis service exposing `getStageAnalysis()` and `getToolAnalysis(toolName)` targeting `GET /api/stage-analysis`. |
| `frontend/src/services/index.ts` | Exported `stageAnalysisService`. |
| `frontend/src/pages/StageAnalysis/components/ToolTabNav.tsx` | Accessible horizontal tool tab navigation bar for all 7 scanners with keyboard navigation and pass rate badges. |
| `frontend/src/pages/StageAnalysis/components/ToolMetricsOverview.tsx` | 4-card KPI summary displaying flaw delta, pass rate, scan duration, and critical resolved for the active tool. |
| `frontend/src/pages/StageAnalysis/components/GateRuleCallout.tsx` | Mandatory gate criterion card detailing fail-secure exit conditions and direct catalog links. |
| `frontend/src/pages/StageAnalysis/components/ToolComparisonVisual.tsx` | Visual before-and-after vulnerability comparison bars showing proportion eliminated vs backlog remaining. |
| `frontend/src/pages/StageAnalysis/components/DeveloperPreventionCard.tsx` | Root cause prevention card detailing common developer mistakes, avoidance practices, and academic viva defense insights. |
| `frontend/src/pages/StageAnalysis/StageAnalysisPage.tsx` | Master view uniting tool tabs, metrics overview, gate rules, visual comparison bars, and deep linking (?tool=). |
| `frontend/src/pages/StageAnalysis/__tests__/StageAnalysisPage.test.tsx` | 5 automated Vitest/RTL tests asserting loading, tab switching, Checkov backlog rendering, URL parameter deep-linking, and error recovery. |
| `docs/00-INDEX.md`, `docs/03-SYSTEM-ARCHITECTURE.md`, `docs/05-FOLDER-STRUCTURE.md`, `docs/06-CODE-EXPLANATION.md`, `docs/07-DEVELOPMENT-LOG.md`, `docs/09-MOCK-DATA-REGISTER.md`, `docs/10-TEST-CASES-AND-RESULTS.md`, `docs/review/M5-review.md` | Synchronized full project documentation suite. |

---

## 3. Key Decisions & Deviations from Plan
1. **Full 7-Tool Coverage in Pipeline Sequence**: Tabs are ordered chronologically matching pipeline execution: Gitleaks (Stage 1), SonarCloud (Stage 2), Checkov (Stage 2), Trivy (Stage 3), Cosign (Stage 4), Kyverno (Stage 5), and OWASP ZAP (Stage 6).
2. **Backlog Visibility vs. Blind 100% Elimination**: The visual comparison explicitly models Checkov's 3 remaining low/medium backlog items (e.g. read-only rootfs) alongside its 28 eliminated critical/high flaws, demonstrating realistic DevSecOps risk triage during academic defense.
3. **URL Search Parameter Synchronization**: Supported `?tool=` deep linking (e.g. `/stages?tool=Checkov`), enabling seamless cross-linking from finding cards directly into specific tool stage audit panels.
4. **Deviations from Plan**: None. All requirements were implemented as specified.

---

## 4. Verification Output Summary

- **TypeScript Type-Check (`tsc --noEmit`)**:
  ```text
  > gaterail-dashboard@1.0.0 type-check
  > tsc --noEmit
  Exit code: 0 (0 errors)
  ```
- **ESLint Code Quality (`eslint .`)**:
  ```text
  > gaterail-dashboard@1.0.0 lint
  > eslint .
  Exit code: 0 (0 errors, 0 warnings)
  ```
- **Frontend Test Suite (`vitest run`)**:
  ```text
  Test Files  19 passed (19)
       Tests  93 passed (93)
    Duration  27.92s
  ```
- **Backend Test Suite (`pytest -q`)**:
  ```text
  53 passed, 1 warning in 0.67s (96% backend coverage)
  ```
- **Combined Test Suite**: **146 / 146 tests passed (100% pass rate)** across 21 test files.
- **Production Build (`vite build`)**:
  ```text
  ✓ 2068 modules transformed.
  dist/index.html                   0.74 kB │ gzip:   0.46 kB
  dist/assets/index-Kn99Twoy.css   110.05 kB │ gzip:  19.28 kB
  dist/assets/index-Ct--h4se.js    887.39 kB │ gzip: 254.60 kB
  ✓ built in 8.85s
  Exit code: 0
  ```

---

## 5. Viva Discussion Points & Theoretical Rationale
- **Viva Defense Question**: *"Why deploy both Kyverno admission control at runtime and Checkov static analysis during CI?"*
- **Defense Answer**: *"This exemplifies defense-in-depth across the lifecycle. Checkov operates early as a static 'shift-left' linter on developer pull requests, catching unencrypted S3 buckets or root containers in raw YAML before code is merged. However, CI linters cannot prevent an engineer from applying an emergency manifest directly to the Kubernetes cluster via kubectl. Kyverno operates at cluster admission time, validating all incoming AdmissionReview requests and rejecting unsigned or root containers at runtime regardless of how the manifest was submitted."*

