# System Architecture & Technical Specifications

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M1 (Docs Migration), commit pending

This document details the end-to-end architecture of the DevSecOps pipeline and the GateRail frontend security dashboard, including data pipelines, layer separation, and REST API contracts.

---

## 1. End-to-End Pipeline Architecture

The pipeline enforces continuous security compliance from developer commit to Kubernetes cluster admission:

```mermaid
flowchart LR
    Dev["Developer Git Push"] --> Gitleaks["Gate 1: Gitleaks\n(Secret Scan, 12s)"]
    Gitleaks -->|"Pass"| SAST["Gate 2: SonarCloud + Checkov\n(SAST & IaC, 65s)"]
    Gitleaks -.->|"Fail"| Stop1["Build Blocked\nSecrets Found"]
    
    SAST -->|"Pass"| Build["Gate 3: Docker Build + Trivy\n(CVE Scan, 100s)"]
    SAST -.->|"Fail"| Stop2["Build Blocked\nQuality Gate Failed"]
    
    Build -->|"Pass"| Sign["Gate 4: Cosign + ECR\n(Image Signing, 22s)"]
    Build -.->|"Fail"| Stop3["Build Blocked\nCritical CVE Found"]
    
    Sign --> Admission["Gate 5: Kyverno Controller\n(Admission Policy, 4s)"]
    
    Admission -->|"Admitted"| Deploy["Deploy to EKS Staging"]
    Admission -.->|"Rejected"| Stop4["Admission Blocked\nUnsigned/Root Image"]
    
    Deploy --> ZAP["Gate 6: OWASP ZAP\n(DAST Scan, 190s)"]
    ZAP -->|"Pass"| Prod["Production Release"]
    ZAP -.->|"Fail"| Stop5["Deployment Rolled Back\nDAST High Alert"]

    subgraph Dashboard["GateRail Dashboard"]
        Ingest["Backend Ingestion\n(FastAPI / Mock Data)"]
        UI["GateRail UI Dashboard\n(Overview, Runs, Findings)"]
        Ingest --> UI
    end

    Gitleaks -.->|"Scan Artifacts"| Ingest
    SAST -.->|"Sonar/Checkov JSON"| Ingest
    Build -.->|"Trivy JSON"| Ingest
    Sign -.->|"Cosign Signature"| Ingest
    Admission -.->|"AdmissionReview Logs"| Ingest
    ZAP -.->|"ZAP XML/JSON"| Ingest
```

---

## 2. Frontend Layered Architecture

GateRail follows a strict unidirectional data flow and layered architecture. Components never call fetch/axios directly; all requests flow through an abstracted services layer:

```mermaid
flowchart TD
    subgraph ViewLayer["Presentation Layer (Pages)"]
        Overview["OverviewPage"]
        Runs["PipelineRunsPage"]
        Findings["FindingsPage"]
        Stages["StageAnalysisPage"]
        Checklist["FixChecklistPage"]
        Policy["RuntimePolicyPage"]
        Evidence["EvidencePage"]
    end

    subgraph ComponentLayer["Component Primitives & Layout"]
        Layout["AppShell / Sidebar / Topbar / PageHeader"]
        Common["KpiCard / SeverityBadge / StatusBadge / QuickLinkCard"]
        GateRailComponents["GateRail Track / BeforeAfterScrubber / DurationChart / DonutRings"]
    end

    subgraph HooksLayer["State & Hooks Layer"]
        Theme["ThemeContext (safeStorage)"]
        UseAsync["useAsync Hook (Planned M2)"]
    end

    subgraph ServiceLayer["Services & Data Layer"]
        ApiService["apiService.ts (Planned M2)"]
        MockData["missionControlData.ts (Implemented)"]
        EnvConfig["VITE_USE_MOCK_DATA / VITE_API_BASE_URL"]
    end

    subgraph BackendTarget["Target Backend"]
        FastAPI["FastAPI Backend (Planned)"]
    end

    ViewLayer --> ComponentLayer
    ViewLayer --> HooksLayer
    HooksLayer --> ServiceLayer
    ServiceLayer -->|"VITE_USE_MOCK_DATA = true"| MockData
    ServiceLayer -->|"VITE_USE_MOCK_DATA = false"| FastAPI
```

---

## 3. Data Flow: Scanner Reports to Dashboard

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer
    participant CI as GitHub Actions
    participant Tools as Scanners (Trivy, Gitleaks, Checkov, ZAP, Kyverno)
    participant ECR as AWS ECR + KMS
    participant API as FastAPI Backend (Planned)
    participant Dashboard as GateRail Dashboard

    Dev->>CI: git push feature-branch
    CI->>Tools: Execute Security Gates 1 to 6
    Tools-->>CI: Generate JSON/SARIF audit reports
    alt Gate Failure
        Tools-->>CI: Non-zero exit code
        CI-->>Dev: Pipeline Failed (Fail-Secure)
    else All Gates Passed
        CI->>ECR: Push & Cosign Image with KMS Key
        CI->>API: Ingest Scan Reports & Admission Logs
    end
    Dashboard->>API: GET /api/summary & GET /api/runs
    API-->>Dashboard: Return Typed Normalized JSON
    Dashboard->>Dashboard: Render GateRail Track & Scrubber
```

---

## 4. REST API Contract & Implementation Status

All data access goes through the services layer matching this planned API. In mock mode (`VITE_USE_MOCK_DATA=true`), static typed mock data is returned with artificial latency for skeleton loader testing. In live mode, requests target `VITE_API_BASE_URL`.

| Endpoint | HTTP Method | Expected Response Model | Description | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| `/api/summary` | `GET` | `MetricSummary` | High-level KPI summary: baseline vs. remediated counts for CVEs, secrets, misconfigs, ZAP alerts, and runtime admission. | **Implemented** (Client Mock in M1; full Service in M2) |
| `/api/runs` | `GET` | `PipelineRun[]` | List of all pipeline runs (#42 down to #38 baseline) with status, duration, commit hash, and failure stages. | **Implemented** (Client Mock in M1; full Service in M2) |
| `/api/runs/{id}` | `GET` | `PipelineRunDetail` | Detailed execution log for a specific pipeline run, including durations and failure remediation advice. | **Planned** (M3) |
| `/api/findings` | `GET` | `Finding[]` | Complete catalog of security findings across all tools with severity, file location, tool name, and fix guidance. | **Planned** (M4) |
| `/api/policy-decisions` | `GET` | `PolicyDecision[]` | Log of Kyverno admission decisions (admit vs. reject), pod specs, violations, and rule IDs. | **Planned** (M6) |
| `/api/stage-analysis` | `GET` | `ToolAnalysis[]` | Deep-dive metrics per security tool: gate rules, before/after categories, scan duration history, and pass rates. | **Planned** (M5) |
| `/api/evidence` | `GET` | `EvidenceItem[]` | Cryptographic signatures, Cosign attestation bundles, and raw tool scan artifacts for audit download. | **Planned** (M7) |

