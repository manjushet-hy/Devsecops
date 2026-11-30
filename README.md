# GateRail · DevSecOps Policy-as-Code Dashboard

> **Academic Project Title:** DevSecOps Pipeline with Policy-as-Code  
> **Target Cloud Environment:** Amazon Web Services (AWS)  
> **Documentation Index:** [`docs/00-INDEX.md`](docs/00-INDEX.md)

Final-Year Engineering Project demonstrating end-to-end continuous security compliance from git commit to Amazon EKS production deployment using automated gates and Policy-as-Code admission enforcement.

---

## 1. Documentation Map
All project specifications, architecture diagrams, code explanations, and viva defense references live in the [`docs/`](docs/00-INDEX.md) directory:

- 🗺️ [`docs/00-INDEX.md`](docs/00-INDEX.md) — Master documentation index and update triggers
- 📜 [`docs/01-AGENT-INSTRUCTIONS.md`](docs/01-AGENT-INSTRUCTIONS.md) — AI agent governance, scope guard, and code rules
- 📋 [`docs/02-PROJECT-BRIEF.md`](docs/02-PROJECT-BRIEF.md) — Project specifications, security toolchain, and academic goals
- 🏗️ [`docs/03-SYSTEM-ARCHITECTURE.md`](docs/03-SYSTEM-ARCHITECTURE.md) — Mermaid diagrams (pipeline, frontend, scanner flow) and API contract
- 🎨 [`docs/04-DESIGN-SYSTEM.md`](docs/04-DESIGN-SYSTEM.md) — GateRail tokens, components, and WCAG AA contrast audit ratios
- 📁 [`docs/05-FOLDER-STRUCTURE.md`](docs/05-FOLDER-STRUCTURE.md) — Repository tree and comprehensive file-by-file index
- 🔍 [`docs/06-CODE-EXPLANATION.md`](docs/06-CODE-EXPLANATION.md) — Component walkthroughs, data flow, accessibility, and viva defense Q&A
- 📝 [`docs/07-DEVELOPMENT-LOG.md`](docs/07-DEVELOPMENT-LOG.md) — Append-only engineering log (`DL-001` onward)
- 📦 [`docs/08-DEPENDENCIES.md`](docs/08-DEPENDENCIES.md) — Dependency justifications and npm security audit records
- 🗃️ [`docs/09-MOCK-DATA-REGISTER.md`](docs/09-MOCK-DATA-REGISTER.md) — Inventory of mock and real datasets, consumer components, and backend sources
- 🧪 [`docs/10-TEST-CASES-AND-RESULTS.md`](docs/10-TEST-CASES-AND-RESULTS.md) — Master register of all backend and frontend test cases and execution results

---

## 2. Project Architecture & Pipeline Gates

This dashboard visualizes the results of an automated security pipeline orchestrating 6 sequential validation gates:

| Stage | Security Tool | Category | Gate Rule & Enforcement Rationale |
| :--- | :--- | :--- | :--- |
| **Stage 1 (12s)** | **Gitleaks** | Secret Scanning | Fails build on any committed secrets, API keys, or private tokens. |
| **Stage 2 (65s)** | **SonarCloud + Checkov** | SAST & IaC | Fails on security hotspots, bugs, and Terraform/Kubernetes misconfigurations. |
| **Stage 3 (100s)** | **Docker + Trivy** | Container CVE | Scans built container images; strictly fails build on any `CRITICAL` severity CVE. |
| **Stage 4 (22s)** | **Cosign + ECR** | Image Signing | Cryptographically signs approved container images in Amazon ECR using AWS KMS. |
| **Stage 5 (4s)** | **Kyverno** | Policy-as-Code | Kubernetes admission controller rejecting unsigned images, root containers, and unauthorized registries. |
| **Stage 6 (190s)** | **OWASP ZAP** | DAST | Dynamic vulnerability testing against the running staging application. |

*Baseline run without security gates takes 32s. The pipeline adds +6m 33s (total 7m 05s) to eliminate 52 of 55 vulnerabilities before release.*

---

## 3. Windows PowerShell Setup & Local Development

### Prerequisites
- **Node.js**: v20+ or v22+ (tested on Node `v22.21.0`)
- **npm**: v10+ (tested on npm `10.9.4`)
- **Python**: v3.10+ (tested on Python `3.11.9`)
- **PowerShell**: Windows 10/11 native PowerShell

---

### Backend Quick Start (FastAPI REST Service)
1. Open PowerShell and navigate into the `backend` folder:
   ```powershell
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
3. Install pinned backend dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Start the FastAPI development server via Uvicorn:
   ```powershell
   uvicorn app.main:app --reload --port 8000
   ```
   - API endpoints: `http://localhost:8000/api/summary`, `/api/runs`, `/api/health`
   - Interactive Swagger API documentation: `http://localhost:8000/docs`
   - Redoc documentation: `http://localhost:8000/redoc`

---

### Frontend Quick Start (React + Vite Dashboard)
1. In a new PowerShell terminal, navigate into the `frontend` folder:
   ```powershell
   cd frontend
   ```
2. Copy the environment configuration template:
   ```powershell
   Copy-Item .env.example .env
   ```
   > **Note on Backend Integration:**
   > - To run with client mock data: Keep `VITE_USE_MOCK_DATA=true`.
   > - To connect to the live FastAPI backend: Set `VITE_USE_MOCK_DATA=false` and `VITE_API_BASE_URL=http://localhost:8000`.
3. Install frontend dependencies:
   ```powershell
   npm install
   ```
4. Start the Vite local development server:
   ```powershell
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## 4. Dashboard Views & Key Features

GateRail provides 7 specialized operational and analytical views:

1. **Overview Center (`/`)**: Executive security posture, KPI count-up metrics, interactive 6-stage GateRail packet animation, and Before/After vulnerability remediation scrubber.
2. **Pipeline Runs Audit (`/runs`)**: Detailed CI/CD execution history (#42 through #38 baseline), duration progression chart, 6-stage execution breakdown, and developer remediation checklists for failed runs.
3. **Security Findings Catalog (`/findings`)**: Multi-tool filterable and searchable vulnerability catalog with live NIST NVD CVE intelligence modals (CVSS 10.0, CISA KEV exploitation, and CWE taxonomies).
4. **Remediation Fix Checklist (`/checklist`)**: Prioritized P0/P1/P2 actionable tasks with real-time completion progress tracking and resilient browser storage.
5. **Stage Deep-Dive Analysis (`/stages`)**: Comprehensive per-tool analysis across all 7 scanners with automated gate criteria, visual before/after flaw comparisons, and developer prevention guidance.
6. **Kyverno Runtime Policy Simulator (`/policy`)**: Interactive Kubernetes admission control laboratory with 5 attack presets, real-time admission evaluation, rule checklist, and Pod YAML export.
7. **Compliance Evidence & Audit Registry (`/evidence`)**: Audit-ready registry of 7 official compliance artifacts with cryptographic SHA-256 digests, payload inspector modal, and SLSA Level 3 supply chain defense callout.

---

## 5. Quality Verification Commands

### Backend Verification (Pytest)
Run from the repository root:
```powershell
# Execute the complete automated test suite (53 tests, 96% coverage)
.\backend\.venv\Scripts\python.exe -m pytest backend/tests -v
```

### Frontend Verification (Vitest & Linters)
Run from the `frontend/` directory:
```powershell
# Type-checking (0 errors)
npm run type-check

# Linting (ESLint + jsx-a11y - 0 errors, 0 warnings)
npm run lint

# Unit & Component Tests (Vitest - 22 test suites, 113 tests)
npm run test

# Production Build (Vite - builds cleanly in ~8.6s)
npm run build
```

---

## 6. Security & Viva Defense Standards
- **Supply Chain Integrity**: Meets SLSA Level 3 guidelines with non-falsifiable Cosign KMS container signatures and in-toto attestations.
- **Defense in Depth**: Integrates shift-left static analysis (Checkov, SonarCloud) in CI with fail-secure admission control (Kyverno) in Kubernetes at runtime.
- **Accessibility & Contrast**: Strict WCAG 2.1 AA compliance with programmatic luminance contrast verification (31 automated tests), full keyboard navigation, and ARIA dialogs.
- **Real CVE Intelligence**: Integrated NIST NVD SQLite engine indexing 23,501 real CVE records queried dynamically by the findings catalog.
