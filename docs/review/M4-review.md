# Milestone M4 Review Pack: Findings Catalog & Fix Checklist

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Milestone:** M4 (Findings Catalog, Live NVD Intelligence Modal & Fix Checklist)  
> **Status:** Completed, verified, and ready for commit  
> **Date:** 2026-11-30  

---

## 1. Goal of the Milestone
Deliver the production-grade **Findings Catalog** (`/findings`) and **Remediation Fix Checklist** (`/checklist`), replacing initial placeholder states. The views connect detected vulnerabilities from 5 scanners (Trivy, Gitleaks, Checkov, SonarCloud, OWASP ZAP) with real-time NIST NVD intelligence lookups (`GET /api/cves/{cve_id}`), and empower developers with a prioritized, persistent remediation workflow.

---

## 2. Files Changed & Purpose

| File | Purpose |
| :--- | :--- |
| `frontend/src/types/models.ts` | Added `CvssInfo`, `KnownExploitedInfo`, and `CveDetail` contracts matching the backend NVD endpoint. |
| `frontend/src/services/mockData.ts` | Added 8 diverse findings (`MOCK_FINDINGS`) across all 5 scanners and mock Log4Shell record (`MOCK_CVE_LOG4SHELL`). |
| `frontend/src/services/findingService.ts` | Findings service exposing `getFindings()` and `getFindingById(id)` targeting `GET /api/findings`. |
| `frontend/src/services/cveService.ts` | CVE intelligence service exposing `getCveDetails(cveId)` targeting live `GET /api/cves/{cve_id}` with mock fallback. |
| `frontend/src/services/index.ts` | Exported `findingService` and `cveService`. |
| `frontend/src/pages/Findings/components/FindingCard.tsx` | Finding presentation card with multi-modal badges, file coordinates (`file:line`), "Why it matters", and "Developer fix guidance". |
| `frontend/src/pages/Findings/components/CveDetailModal.tsx` | Live NVD modal querying `GET /api/cves/{cve_id}` with CVSS meter, CISA KEV alert banner, CWE badges, and NIST description. |
| `frontend/src/pages/Findings/FindingsPage.tsx` | Master findings catalog with 4 KPI tiles, tool filter pills, severity dropdown, status filter, and live modal. |
| `frontend/src/pages/Findings/__tests__/FindingsPage.test.tsx` | 6 automated Vitest/RTL tests asserting loading, tool filtering, severity filtering, search, and live NVD modal trigger. |
| `frontend/src/pages/FixChecklist/FixChecklistPage.tsx` | Prioritized remediation checklist grouped into P0, P1, P2, progress bar, checkbox toggling, and `safeStorage` persistence. |
| `frontend/src/pages/FixChecklist/__tests__/FixChecklistPage.test.tsx` | 4 automated Vitest/RTL tests asserting loading, P0/P1/P2 grouping, progress bar, checkbox toggling, and open-only filtering. |
| `docs/00-INDEX.md`, `docs/03-SYSTEM-ARCHITECTURE.md`, `docs/05-FOLDER-STRUCTURE.md`, `docs/06-CODE-EXPLANATION.md`, `docs/07-DEVELOPMENT-LOG.md`, `docs/09-MOCK-DATA-REGISTER.md`, `docs/10-TEST-CASES-AND-RESULTS.md`, `docs/review/M4-review.md` | Synchronized full project documentation suite. |

---

## 3. Key Decisions & Deviations from Plan
1. **Live NVD Integration via Read-Only Local SQLite**: Clicking "Inspect NVD Record" on CVE findings queries `GET /api/cves/{cve_id}` directly against our local 23,501-record SQLite database (`backend/data/nvd/nvd.sqlite`). Surfaces CVSS 10.0 score, CVSS vector string, CISA KEV active exploitation alerts, and CWE taxonomy tags in real time.
2. **Synchronous State Derivation with Safe Storage**: Checklist state initializes synchronously, prioritizing user-saved state in `safeStorage` if present, while gracefully defaulting to remediated findings without loading flashes.
3. **Multi-Dimensional Filtering**: Findings page supports combined filtering across security tool (Trivy, Gitleaks, Checkov, SonarCloud, ZAP), severity (Critical, High, Medium, Low), status (All, Open, Remediated), and full-text search.
4. **Deviations from Plan**: None. All requirements from the milestone specification were fulfilled.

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
  Test Files  18 passed (18)
       Tests  88 passed (88)
    Duration  37.14s
  ```
- **Backend Test Suite (`pytest -q`)**:
  ```text
  53 passed, 1 warning in 0.84s (96% backend coverage)
  ```
- **Combined Test Suite**: **141 / 141 tests passed (100% pass rate)** across 20 test files.
- **Production Build (`vite build`)**:
  ```text
  ✓ 2062 modules transformed.
  dist/index.html                   0.74 kB │ gzip:   0.47 kB
  dist/assets/index-B5sWemyZ.css   106.06 kB │ gzip:  18.77 kB
  dist/assets/index-BjF4DKBh.js    862.45 kB │ gzip: 249.00 kB
  ✓ built in 9.55s
  Exit code: 0
  ```

---

## 5. Viva Discussion Points & Theoretical Rationale
- **Viva Defense Question**: *"Why triage developer remediation into P0, P1, and P2 priority tiers rather than ordering purely by CVSS score?"*
- **Defense Answer**: *"CVSS evaluates intrinsic technical severity in isolation, whereas pipeline gates enforce operational risk in context. For example, a leaked AWS credential has no CVE or CVSS score, yet it represents an immediate P0 pipeline blocker because Gitleaks fails fast at 12 seconds. Organizing into P0 (Fix Now: pipeline blockers), P1 (Fix Soon: high-risk code/IaC flaws), and P2 (Backlog: defense-in-depth hygiene) aligns developer remediation with CI/CD admission gating and business risk."*
