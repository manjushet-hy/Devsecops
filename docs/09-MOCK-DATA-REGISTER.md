# Mock Data Register

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M1 (Docs Migration), commit pending

This register tracks every dummy and sample dataset currently powering the GateRail dashboard, the components and pages that consume it, its future live backend source, and its transition status.

---

## 1. Mock Data Inventory

| Dataset | Source File | Consumed By (Pages & Components) | Future Real Source | Status | Date Replaced |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Gate Stages & Durations** (`GATE_STAGES`) | `frontend/src/data/missionControlData.ts` | `OverviewPage`, `GateRail.tsx`, `BeforeAfterScrubber.tsx` | GitHub Actions Workflow step execution times via FastAPI `/api/runs/{id}` | **Mock** | *Pending (M2/M3)* |
| **Pipeline Runs History** (`PIPELINE_RUNS`) | `frontend/src/data/missionControlData.ts` | `OverviewPage`, `GateRail.tsx`, `PipelineRunsPage` | GitHub Actions Workflow API / Database via FastAPI `/api/runs` | **Mock** | *Pending (M2/M3)* |
| **Tracked Security Metrics** (`TRACKED_METRICS`) | `frontend/src/data/missionControlData.ts` | `OverviewPage`, `BeforeAfterScrubber.tsx`, `KpiCard.tsx` | Aggregated scanner reports (Trivy, Gitleaks, Checkov, ZAP, Kyverno) via FastAPI `/api/summary` | **Mock** | *Pending (M2)* |
| **Baseline Run Seconds** (`BASELINE_RUN_SECONDS`) | `frontend/src/data/missionControlData.ts` | `GateRail.tsx`, `BeforeAfterScrubber.tsx` | Baseline CI workflow run time (unsecured run #38) from backend | **Mock** | *Pending (M2)* |
| **Notification Items** | `frontend/src/data/missionControlData.ts` (Planned M2) | `Topbar.tsx` (Notification bell) | Recent pipeline failure events from `/api/runs` | **Mock** | *Pending (M2)* |
| **User Profile Chip** | `frontend/src/components/layout/Topbar.tsx` | `Topbar.tsx` | AWS IAM or Auth0 session identity via backend | **Mock** | *Pending (M7)* |
| **Security Findings Catalog** | `frontend/src/data/findingsData.ts` (Planned M4) | `FindingsPage`, `FixChecklistPage` | Trivy, Gitleaks, Checkov, ZAP, SonarCloud JSON reports via `/api/findings` | **Mock** | *Pending (M4)* |
| **Kyverno Admission Decisions** | `frontend/src/data/policyData.ts` (Planned M6) | `RuntimePolicyPage` | Kubernetes Kyverno AdmissionReview audit logs via `/api/policy-decisions` | **Mock** | *Pending (M6)* |
| **Stage Deep Dive Analysis** | `frontend/src/data/stageAnalysisData.ts` (Planned M5) | `StageAnalysisPage` | Per-tool historical metrics via `/api/stage-analysis` | **Mock** | *Pending (M5)* |
| **Compliance Evidence Artifacts** | `frontend/src/data/evidenceData.ts` (Planned M7) | `EvidencePage` | AWS S3/ECR Cosign signature artifacts & SARIF files via `/api/evidence` | **Mock** | *Pending (M7)* |

---

## 2. Transition Plan & Guidelines
1. **Zero Component Refactoring**: All UI components consume data exclusively through TypeScript interfaces defined in `src/types/`. When the FastAPI backend is connected, only the services layer (`src/services/apiService.ts`) changes.
2. **Mock Mode Switching**: Controlled via `VITE_USE_MOCK_DATA=true/false` in `frontend/.env`.
3. **Simulated Latency**: In mock mode, the service layer will simulate 300–600ms network latency to test skeleton loading states and responsive transitions.

