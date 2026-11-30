# Milestone M6 Review Pack: Kyverno Runtime Policy Simulator & Admission Log

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Milestone:** M6 (Runtime Policy Simulator & Cluster Admission Log)  
> **Status:** Completed, verified, and ready for commit  
> **Date:** 2026-11-30  

---

## 1. Goal of the Milestone
Deliver the production-grade **Runtime Policy Simulator** view (`/policy`), replacing the milestone scaffold placeholder. The view provides an interactive Kubernetes admission control laboratory powered by a pure functional policy evaluator (`evaluateAdmissionPolicy`), a searchable and filterable Kyverno admission decision log (`/api/policy-decisions`), live Kubernetes Pod YAML preview, and an academic viva defense callout explaining Kyverno vs OPA Gatekeeper.

---

## 2. Files Changed & Purpose

| File | Purpose |
| :--- | :--- |
| `frontend/src/utils/policyEvaluator.ts` | Pure functional evaluator assessing Pod specifications against 4 Kyverno policies (`check-image-signature`, `restrict-image-registries`, `require-non-root-user`, `disallow-privileged-containers`) + Pod manifest YAML generator. |
| `frontend/src/utils/__tests__/policyEvaluator.test.ts` | 8 automated unit tests verifying each policy rule independently, multi-rule violations, and YAML generation. |
| `frontend/src/services/mockData.ts` | Added `MOCK_POLICY_DECISIONS` (POL-001 through POL-005) mirroring `backend/app/data/sample_data.py`. |
| `frontend/src/services/policyService.ts` | Policy decisions service exposing `getPolicyDecisions()` and `getDecisionById(id)` targeting `GET /api/policy-decisions`. |
| `frontend/src/services/index.ts` | Exported `policyService`. |
| `frontend/src/pages/RuntimePolicy/components/PolicySimulator.tsx` | Interactive simulator with 5 presets, live controls, real-time admission banner (emerald/red), rule checklist, and YAML preview. |
| `frontend/src/pages/RuntimePolicy/components/AdmissionLogTable.tsx` | Searchable, filterable audit log of historical Kyverno admission webhook decisions with outcome pills (`All`, `Allowed`, `Blocked`). |
| `frontend/src/pages/RuntimePolicy/components/KyvernoVivaCallout.tsx` | Academic viva defense callout detailing Kyverno vs OPA Gatekeeper, admission webhook mechanics, and Enforce vs Audit modes. |
| `frontend/src/pages/RuntimePolicy/RuntimePolicyPage.tsx` | Master view assembling top 4 KPI cards, simulator, log table, and viva callout with loading skeletons and error resilience. |
| `frontend/src/pages/RuntimePolicy/__tests__/RuntimePolicyPage.test.tsx` | 6 automated Vitest/RTL tests asserting loading, presets, live toggle re-evaluations, YAML preview, and log filtering. |
| `docs/00-INDEX.md`, `docs/03-SYSTEM-ARCHITECTURE.md`, `docs/05-FOLDER-STRUCTURE.md`, `docs/06-CODE-EXPLANATION.md`, `docs/07-DEVELOPMENT-LOG.md`, `docs/09-MOCK-DATA-REGISTER.md`, `docs/10-TEST-CASES-AND-RESULTS.md`, `docs/review/M6-review.md` | Synchronized full project documentation suite. |

---

## 3. Key Decisions & Deviations from Plan
1. **Pure Function Decoupling**: Evaluating policies in a pure TypeScript function (`frontend/src/utils/policyEvaluator.ts`) guarantees instant, zero-latency feedback during interactive UI manipulation while enabling thorough unit testing in complete isolation from the DOM or network.
2. **5 Realistic Scenario Presets**: Provided instant testing presets (Hardened Release, Unsigned Image, Public Docker Hub, Root Container UID 0, Privileged Pod) allowing viva evaluators to demonstrate admission blocking without manually configuring complex security contexts.
3. **Synchronized Pod YAML Preview**: Dynamically derives valid Kubernetes Pod manifest YAML matching the exact state of simulator controls, allowing developers to copy-paste admission-tested manifests into their CI/CD repositories.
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
  Test Files  21 passed (21)
       Tests  107 passed (107)
    Duration  32.23s
  ```
- **Backend Test Suite (`pytest -q`)**:
  ```text
  53 passed, 1 warning in 0.58s (96% backend coverage)
  ```
- **Combined Test Suite**: **160 / 160 tests passed (100% pass rate)** across 23 test files.
- **Production Build (`vite build`)**:
  ```text
  ✓ 2073 modules transformed.
  dist/index.html                   0.74 kB │ gzip:   0.46 kB
  dist/assets/index-D7hyzRgb.css   116.23 kB │ gzip:  19.88 kB
  dist/assets/index-Bo2m3ReQ.js    917.95 kB │ gzip: 260.40 kB
  ✓ built in 9.16s
  Exit code: 0
  ```

---

## 5. Viva Discussion Points & Theoretical Rationale
- **Viva Defense Question**: *"Why choose Kyverno over OPA Gatekeeper for Kubernetes admission control in GateRail?"*
- **Defense Answer**: *"Kyverno is Kubernetes-native: its policies are defined entirely as standard declarative Kubernetes Custom Resource Definitions (CRDs) in YAML, eliminating the requirement for platform teams to learn and maintain Rego (the specialized query language required by OPA Gatekeeper). Furthermore, Kyverno features native, out-of-the-box integration with Sigstore/Cosign for cryptographic container image signature and attestation verification directly within the admission controller, whereas OPA Gatekeeper requires complex external sidecars or custom Rego extensions."*

