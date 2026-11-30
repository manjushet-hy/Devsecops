# Milestone M3 Review Pack: Pipeline Runs Page & Gate Execution Rail

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Milestone:** M3 (Pipeline Runs & Security Gates Page)  
> **Status:** Completed, verified, and ready for commit  
> **Date:** 2026-11-30  

---

## 1. Goal of the Milestone
Deliver the production-grade **Pipeline Runs & Security Gates** view (`/runs`) replacing the initial scaffold empty state. The view must display historical GitHub Actions CI/CD runs (#42 down to #38 baseline), pipeline run duration trends, an interactive runs table with instant search and outcome filtering, expandable 6-gate execution breakdowns, actionable developer remediation advice for failed gates, and an academic viva defense callout on the fail-secure gate sequencing principle.

---

## 2. Files Changed & Purpose

| File | Purpose |
| :--- | :--- |
| `frontend/src/pages/PipelineRuns/types.ts` | Domain models for filter state (`all`, `passed`, `failed`), stage status, and remediation advice. |
| `frontend/src/pages/PipelineRuns/content/runRemediationAdvice.ts` | Actionable root cause analysis, security impact, and step-by-step developer checklists for failed runs. |
| `frontend/src/pages/PipelineRuns/components/FailSecureCallout.tsx` | Academic viva callout explaining gate ordering, compute savings, and supply chain integrity. |
| `frontend/src/pages/PipelineRuns/components/RunStageDetails.tsx` | 6-stage execution breakdown rendering gate decisions, durations, and failure remediation guidance. |
| `frontend/src/pages/PipelineRuns/components/PipelineRunsTable.tsx` | Interactive runs table with instant search, outcome filter pills, expand/collapse, and keyboard navigation. |
| `frontend/src/pages/PipelineRuns/PipelineRunsPage.tsx` | Master view uniting executive KPI tiles, Recharts duration area chart, runs table, and fail-secure callout. |
| `frontend/src/pages/PipelineRuns/__tests__/PipelineRunsPage.test.tsx` | 5 automated Vitest/RTL tests asserting loading, search, filtering, row expansion, and error recovery. |
| `docs/03-SYSTEM-ARCHITECTURE.md` | Marked Milestone M3 as implemented in system architecture. |
| `docs/05-FOLDER-STRUCTURE.md` | Updated directory tree and file index with new components and test files. |
| `docs/06-CODE-EXPLANATION.md` | Added Section 18 explaining all M3 components with plain English descriptions and viva defense Q&A. |
| `docs/07-DEVELOPMENT-LOG.md` | Appended entry `[DL-021]` and updated completed milestone index. |
| `docs/10-TEST-CASES-AND-RESULTS.md` | Updated executive test summary (78 frontend tests, 131 total) and added M3 test suite entry. |
| `docs/review/M3-review.md` | Self-contained milestone review pack and verification record. |

---

## 3. Key Decisions & Deviations from Plan
1. **Dynamic Stage Status Derivation**: Instead of hard-coding static statuses, `RunStageDetails` evaluates each stage dynamically based on `run.failedStageIndex`. Downstream stages after an early failure automatically render as "0s (Aborted)", visually enforcing the fail-secure concept.
2. **Pre-expanded Landmark Runs**: Runs #42 (fully hardened pass) and #41 (early Trivy container CVE abort) are expanded by default upon page entry to immediately demonstrate the core comparative contrast without requiring extra clicks.
3. **Multi-Modal Accessibility**: Filter pills include both text labels and count badges; stage statuses use distinct shapes, semantic icons (check, cross, minus, alert), and high-contrast borders adhering to WCAG AA.
4. **Deviations from Plan**: None. All requirements from `docs/01-AGENT-INSTRUCTIONS.md` and the user brief were implemented as specified.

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
  Test Files  16 passed (16)
       Tests  78 passed (78)
    Duration  19.17s
  ```
- **Backend Test Suite (`pytest -q`)**:
  ```text
  53 passed, 1 warning in 0.68s
  Total Backend Coverage: 96%
  ```
- **Combined Test Suite**: **131 / 131 tests passed (100% pass rate)** across 18 test files.
- **Production Build (`vite build`)**:
  ```text
  ✓ 2057 modules transformed.
  dist/index.html                   0.74 kB │ gzip:   0.47 kB
  dist/assets/index-B96TLZ0D.css   102.39 kB │ gzip:  18.33 kB
  dist/assets/index-D6ZTq7W_.js    827.03 kB │ gzip: 240.94 kB
  ✓ built in 9.55s
  Exit code: 0
  ```

---

## 5. npm Audit Summary
- **Audit Findings**: 10 vulnerabilities (8 moderate, 2 critical) residing exclusively in transitive development testing tools (`vitest 3.2.7`, `tinypool`, `minimatch`).
- **Production Impact**: **Zero**. None of the flagged packages are bundled into the production client bundle (`dist/`). Resolving requires breaking changes (`vitest@5.1.2`), scheduled for a future dependency upgrade milestone.

---

## 6. Viva Discussion Points & Theoretical Rationale
- **Viva Defense Question**: *"Why is the pipeline gate sequence structured as Gitleaks -> SonarCloud -> Docker/Trivy -> Cosign -> Kyverno -> ZAP?"*
- **Defense Answer**: *"The sequence follows the fail-fast principle based on cost and execution velocity. Gitleaks analyzes text diffs in 12 seconds; if a secret is leaked, the build halts immediately before expensive container compilation (100s) or dynamic vulnerability scanning (190s). Furthermore, Cosign signing and Kyverno admission act as cryptographic supply chain gates, ensuring that untrusted or unsigned binaries can never execute in the production cluster."*
