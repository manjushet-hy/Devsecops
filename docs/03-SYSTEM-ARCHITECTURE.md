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
        Overview["OverviewPage (Implemented M2)"]
        Runs["PipelineRunsPage (Implemented M3)"]
        Findings["FindingsPage (Planned M4)"]
        Stages["StageAnalysisPage (Planned M5)"]
        Checklist["FixChecklistPage (Planned M4)"]
        Policy["RuntimePolicyPage (Planned M6)"]
        Evidence["EvidencePage (Planned M7)"]
    end

    subgraph ComponentLayer["Component Primitives & Layout"]
        Layout["AppShell / Sidebar / Topbar / PageHeader"]
        Common["KpiCard / SeverityBadge / StatusBadge / QuickLinkCard"]
        GateRailComponents["GateRail Track / BeforeAfterScrubber / DurationChart / DonutRings / RunsTable"]
    end

    subgraph HooksLayer["State & Hooks Layer"]
        Theme["ThemeContext (safeStorage)"]
        UseAsync["useAsync Hook (Implemented)"]
    end

    subgraph ServiceLayer["Services & Data Layer"]
        ApiService["api.ts & services layer (Implemented B1)"]
        MockData["mockData.ts (Implemented)"]
        EnvConfig["VITE_USE_MOCK_DATA / VITE_API_BASE_URL"]
    end

    subgraph BackendTarget["Target Backend"]
        FastAPI["FastAPI Backend (Implemented B1/B2)"]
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

## 4. Backend Service Architecture (Milestone B1)

Milestone B1 introduces a contract-first FastAPI backend at `backend/` exposing the complete API contract expected by the dashboard. It serves static sample data matching the frontend's ground-truth metrics, with zero database dependencies.

```mermaid
flowchart TD
    Client["GateRail Frontend (http://localhost:5173)"]
    
    subgraph BackendApp ["FastAPI Backend (http://localhost:8000)"]
        CORS["CORS Middleware\n(Allow: http://localhost:5173)"]
        RouterHub["API Router Dispatcher (/api)"]
        
        subgraph Endpoints ["REST Routers"]
            R_Health["/api/health"]
            R_Summary["/api/summary"]
            R_Runs["/api/runs & /api/runs/{id}"]
            R_Findings["/api/findings"]
            R_Policy["/api/policy-decisions"]
            R_Evidence["/api/evidence"]
            R_Stage["/api/stage-analysis"]
        end
        
        Validation["Pydantic v2 Models & Schema Validation\n(schemas.py)"]
        SampleData["Static Sample Data Store\n(sample_data.py)"]
    end
    
    Client -->|"HTTP GET (VITE_USE_MOCK_DATA=false)"| CORS
    CORS --> RouterHub
    RouterHub --> Endpoints
    Endpoints --> Validation
    Validation --> SampleData
```

### Backend Key Characteristics:
1. **Contract-First Design**: Pydantic models mirror TypeScript models in `frontend/src/types/models.ts` 1:1, using exact field names and types.
2. **CORS Security**: Strictly locked down via `CORSMiddleware` to allow requests only from `http://localhost:5173` (configurable via `ALLOWED_ORIGINS` in `.env`).
3. **No Silent Fallback**: Frontend `apiClient` never silently falls back to mock data when in real API mode; backend returns standard RFC 7807 problem details or clean JSON.
4. **Data Fidelity**: All sample metrics exactly match frontend ground-truth figures (52 of 55 issues eliminated, runs #42 to #38, 6 stages, +6m 33s gate overhead).

---

## 5. REST API Contract & Implementation Status

All data access goes through the services layer matching this API contract. In mock mode (`VITE_USE_MOCK_DATA=true`), static typed mock data is returned with artificial latency for skeleton loader testing. In live mode (`VITE_USE_MOCK_DATA=false`), requests target `VITE_API_BASE_URL` (`http://localhost:8000`).

| Endpoint | HTTP Method | Expected Response Model | Description | Implementation Status | Data Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | `HealthResponse` | Service readiness, version, timestamp, and mode indicator. | **Implemented** (B1) | Static sample data |
| `/api/summary` | `GET` | `MetricSummary` | High-level KPI summary: baseline vs. remediated counts for CVEs, secrets, misconfigs, ZAP alerts, and runtime admission. | **Implemented** (B1) | Static sample data |
| `/api/runs` | `GET` | `Run[]` | List of all pipeline runs (#42 down to #38 baseline) with status, duration, commit hash, and failure stages. | **Implemented** (B1) | Static sample data |
| `/api/runs/{id}` | `GET` | `Run` | Detailed execution log for a specific pipeline run, including durations and failure remediation advice. Returns 404 for unknown run. | **Implemented** (B1) | Static sample data |
| `/api/findings` | `GET` | `Finding[]` | Complete catalog of security findings across all tools with severity, file location, tool name, and fix guidance. | **Implemented** (B1) | Static sample data |
| `/api/policy-decisions` | `GET` | `PolicyDecision[]` | Log of Kyverno admission decisions (admit vs. reject), pod specs, violations, and rule IDs. | **Implemented** (B1) | Static sample data |
| `/api/stage-analysis` | `GET` | `ToolAnalysis[]` | Deep-dive metrics per security tool: gate rules, before/after categories, scan duration history, and pass rates. | **Implemented** (B1) | Static sample data |
| `/api/evidence` | `GET` | `EvidenceItem[]` | Cryptographic signatures, Cosign attestation bundles, and raw tool scan artifacts for audit download. | **Implemented** (B1) | Static sample data |
| `/api/cves/{cve_id}` | `GET` | `CveDetail` | Real-time NVD vulnerability intelligence (CVSS, vector, CWEs, CISA KEV exploitation). Returns 404 if not found, 422 if invalid ID. | **Implemented** (B2) | Local NVD SQLite (`/backend/data/nvd/nvd.sqlite`) |

---

## 6. Frontend TypeScript Contract Specifications (Future M4 Consumer)

> **Implementation Note:** Per Milestone B2 scope guard, frontend files are not modified until Milestone M4 (Findings & Detail views). The matching TypeScript contract below represents the exact wire format served by `GET /api/cves/{cve_id}`:

```typescript
/**
 * CVSS Scoring and Vector Metadata
 */
export interface CvssInfo {
  score?: number | null;
  severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE' | string | null;
  vector?: string | null;
  version?: 'V31' | 'V30' | 'V40' | 'V2' | string | null;
}

/**
 * CISA Known Exploited Vulnerability (KEV) Catalog Status
 */
export interface KnownExploitedInfo {
  flag: boolean;
  added?: string | null;
  name?: string | null;
}

/**
 * Detailed CVE Record Contract (GET /api/cves/{cve_id})
 */
export interface CveDetail {
  id: string;
  published?: string | null;
  lastModified?: string | null;
  status?: string | null;
  description?: string | null;
  cvss: CvssInfo;
  cwe: string[];
  referenceCount: number;
  knownExploited: KnownExploitedInfo;
}
```



