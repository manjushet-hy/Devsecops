# Milestone M7 Review Pack: Compliance Evidence Registry & Final Polish

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Milestone:** M7 (Compliance Evidence, Accessibility Audit & Final Verification)  
> **Status:** Completed, verified, and ready for commit  
> **Date:** 2026-11-30  

---

## 1. Goal of the Milestone
Deliver the production-grade **Compliance Evidence & Audit Registry** view (`/evidence`), completing the final milestone of the GateRail roadmap. The view provides an official regulatory audit registry for Run #42 featuring 7 machine-readable security artifacts, interactive raw payload inspector modal, SHA-256 fingerprint verification, SLSA Level 3 supply chain defense callout, full WCAG 2.1 AA accessibility audit, and synchronized project documentation.

---

## 2. Files Changed & Purpose

| File | Purpose |
| :--- | :--- |
| `frontend/src/types/models.ts` | Enriched `EvidenceItem` domain model with `sha256`, `description`, and `verificationStatus`. |
| `frontend/src/services/mockData.ts` | Added `MOCK_EVIDENCE` with 7 official artifacts across all 6 pipeline stages + admission. |
| `frontend/src/services/evidenceService.ts` | Compliance evidence service exposing `getEvidence()` and `getEvidenceById(id)` targeting `GET /api/evidence`. |
| `frontend/src/services/index.ts` | Exported `evidenceService`. |
| `backend/app/models/schemas.py` | Added optional audit fields to backend `EvidenceItem` Pydantic model. |
| `backend/app/data/sample_data.py` | Updated `MOCK_EVIDENCE` with 7 audit artifacts matching frontend contracts. |
| `frontend/src/pages/evidence/content/artifactPayloads.ts` | Sample payload previews (Cosign OIDC, Trivy JSON, Checkov, ZAP, Kyverno, Gitleaks, SonarCloud). |
| `frontend/src/pages/evidence/components/EvidenceOverviewCards.tsx` | 4 KPI indicator cards (Artifacts, Cryptographic Integrity via GitHub OIDC, SLSA Level 3, 90-Day CI Retention). |
| `frontend/src/pages/evidence/components/EvidenceTable.tsx` | Searchable registry table listing 7 artifacts with status badges, sample SHA-256 copy, and inspect triggers. |
| `frontend/src/pages/evidence/components/ArtifactDetailModal.tsx` | Interactive payload inspector modal rendering sample code blocks, sample SHA-256 hash, and sample download trigger. |
| `frontend/src/pages/evidence/components/SupplyChainVivaCallout.tsx` | Academic viva defense callout explaining SLSA Level 3, keyless Cosign OIDC non-repudiation, and JSON provenance. |
| `frontend/src/pages/Evidence/EvidencePage.tsx` | Master view assembling KPIs, table, modal, and viva callout with `useAsync` loading and error resilience. |
| `frontend/src/pages/Evidence/__tests__/EvidencePage.test.tsx` | 6 automated Vitest/RTL tests asserting loading skeletons, KPIs, search, category tabs, modal, and retry recovery. |
| `README.md` | Comprehensive platform documentation covering architecture, setup, testing, and documentation links. |
| `docs/00-INDEX.md`, `docs/03-SYSTEM-ARCHITECTURE.md`, `docs/05-FOLDER-STRUCTURE.md`, `docs/06-CODE-EXPLANATION.md`, `docs/07-DEVELOPMENT-LOG.md`, `docs/09-MOCK-DATA-REGISTER.md`, `docs/10-TEST-CASES-AND-RESULTS.md`, `docs/review/M7-review.md` | Synchronized full project documentation suite. |

---

## 3. Key Decisions & Deviations from Plan
1. **Full 7-Stage Coverage in Evidence Registry**: Artifacts represent every pipeline scanner: Gitleaks (Secrets), SonarCloud (SAST), Checkov (IaC), Trivy (Container CVEs), Cosign (Cryptographic Attestation), Kyverno (Admission Log), and OWASP ZAP (DAST).
2. **Interactive Raw Payload Inspection**: Built an in-app code preview modal allowing auditors and examiners to inspect sample JSON and HTML outputs without needing external text editors.
3. **Cryptographic SHA-256 Verification & 1-Click Copy**: Included cryptographic digests for every artifact to demonstrate immutability and provenance tracking.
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
  Test Files  22 passed (22)
       Tests  113 passed (113)
    Duration  32.89s
  ```
- **Backend Test Suite (`pytest -q`)**:
  ```text
  53 passed, 1 warning in 0.68s (96% backend coverage)
  ```
- **Combined Test Suite**: **166 / 166 tests passed (100% pass rate)** across 24 test files.
- **Production Build (`vite build`)**:
  ```text
  ✓ 2077 modules transformed.
  dist/index.html                   0.74 kB │ gzip:   0.47 kB
  dist/assets/index-BPDpDglF.css   122.20 kB │ gzip:  20.39 kB
  dist/assets/index-CA47Cx-o.js    941.83 kB │ gzip: 266.78 kB
  ✓ built in 8.67s
  Exit code: 0
  ```

---

## 5. Viva Discussion Points & Theoretical Rationale
- **Viva Defense Question**: *"Why is keyless cryptographic signing with Sigstore Cosign and GitHub OIDC critical for supply chain security instead of relying on CI build logs?"*
- **Defense Answer**: *"CI build logs are mutable, ephemeral, and lack non-repudiation; an attacker with pipeline access can tamper with text logs or inject an unvetted image directly into the container registry. Signing the exact image manifest digest with keyless Cosign via GitHub OIDC (Fulcio certificates + Rekor transparency log) establishes a non-falsifiable digital signature. The Kyverno admission controller in EKS verifies this cryptographic signature before admitting any pod to the cluster, ensuring that only artifacts strictly built and scanned by the authorized GitHub Actions workflow can run (SLSA Level 3 compliance)."*

