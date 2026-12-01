# GateRail · DevSecOps Policy-as-Code Dashboard

> **Academic Project Title:** DevSecOps Pipeline with Policy-as-Code  
> **Target Cloud Architecture:** Amazon Web Services (AWS)  
> **Documentation Index:** [`docs/00-INDEX.md`](docs/00-INDEX.md) | **Docs Rules:** [`docs/13-DOCS-PROTOCOL.md`](docs/13-DOCS-PROTOCOL.md)

GateRail is a security operations dashboard built for a final-year engineering project. It shows how automated security checks ("gates") and Kubernetes admission policies work together to catch vulnerabilities, secrets, and risky configurations before software reaches production.

---

## 1. What Is Built vs. Not Built Yet

### Implemented in This Repository
- **Frontend Dashboard (`frontend/`)**: 7-page React 19 + TypeScript + Tailwind CSS v4 web app with interactive gate replay, Before/After remediation scrubber, findings search, live CVE lookup modal, fix checklist, tool deep-dive analysis, Kyverno policy simulator, and compliance evidence inspector. Supports both client-side sample data mode and live FastAPI mode.
- **Backend REST API (`backend/`)**: FastAPI service exposing 14 routes (`/api/health`, `/api/summary`, `/api/runs`, `/api/runs/{id}`, `/api/findings`, `/api/policy-decisions`, `/api/evidence`, `/api/stage-analysis`, `/api/cves/{cve_id}`, plus Swagger `/docs` and `/redoc`).
- **Real NIST NVD Engine (`backend/app/nvd/`)**: CLI and read-only SQLite repository indexing downloaded NIST NVD `.json.xz` feeds for live CVE inspection (CVSS scores, vectors, CWEs, and CISA KEV flags).
- **Automated Verification Suites**: Backend API, CORS, hostile-input, contract-drift, and NVD tests (`pytest`), frontend component tests (`vitest`), Playwright Chromium E2E tests (mock & live API modes), Axe WCAG accessibility scans, and documentation link verification.

### Not Built Yet (Future Infrastructure Scope)
- **GitHub Actions CI/CD Workflows**: Live automated runner YAML orchestrating Gitleaks, SonarCloud, Checkov, Trivy, Cosign, and OWASP ZAP on commits.
- **Terraform & AWS Infrastructure**: Cloud provisioning for Amazon EKS, ECR, KMS, and Secrets Manager.
- **Live Kubernetes / Kyverno Cluster**: Real cluster admission webhooks (currently demonstrated in the interactive UI simulator and sample audit logs).
- **Automated Scanner Output Ingestion**: Pipeline metrics, runs `#38`–`#42`, findings, and evidence payloads are currently structured sample data derived from the target baseline (only the NIST NVD CVE database queries real external data).

---

## 2. Pipeline Gates & Target Baseline

GateRail tracks a 6-stage fail-secure security pipeline compared against an unsecured 32-second baseline run (`#38`):

| Stage | Security Tool | Category | What It Checks |
| :--- | :--- | :--- | :--- |
| **Stage 1 (12s)** | **Gitleaks** | Secret Scanning | Stops the build if API keys, tokens, or private keys are committed. |
| **Stage 2 (65s)** | **SonarCloud + Checkov** | SAST & IaC | Checks source code hotspots and Terraform/Kubernetes misconfigurations. |
| **Stage 3 (100s)** | **Docker + Trivy** | Container CVE | Scans container images and fails immediately on `CRITICAL` CVEs (such as Log4Shell). |
| **Stage 4 (22s)** | **Cosign + ECR** | Image Signing | Cryptographically signs approved container images with AWS KMS. |
| **Stage 5 (4s)** | **Kyverno** | Policy-as-Code | Blocks unsigned images, non-ECR registries, root UIDs, and privileged pods in Kubernetes. |
| **Stage 6 (190s)** | **OWASP ZAP** | DAST | Runs dynamic web vulnerability tests against the staging application. |

*Adding these automated checks adds **+6m 33s** (`7m 05s` total on passing Run `#42`) and eliminates **52 of 55** tracked issues (94.5%) before deployment.*

---

## 3. Clean-Room Setup on Windows PowerShell

### Prerequisites
- **Node.js**: v20+ or v22+ (tested on `v22.21.0`) and **npm** v10+ (tested on `10.9.4`)
- **Python**: v3.10+ (tested on Python `3.11.9`)
- **Git** and **Windows PowerShell**

### Step 1: Set Up and Start the Backend (FastAPI)
From the **repository root** (`DevSecops`):

```powershell
# 1. Create the Python virtual environment
python -m venv backend/.venv

# 2. Install backend runtime + test + audit dependencies
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt

# 3. Copy the environment configuration template (optional for custom ports/NVD dir)
Copy-Item backend\.env.example backend\.env

# 4. Start the FastAPI server on port 8000
.\backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --port 8000
```

Once running:
- Health check: `http://127.0.0.1:8000/api/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`

> **Optional Real NIST NVD Data Load (requires internet once):**  
> All automated tests run offline with fixture databases. To populate the local NVD SQLite database (`backend/data/nvd/nvd.sqlite`) for live browser CVE lookups (such as `CVE-2021-44228`):
> ```powershell
> $env:PYTHONPATH = "backend"
> .\backend\.venv\Scripts\python.exe -m app.nvd load 2021
> ```

### Step 2: Set Up and Start the Frontend (React + Vite)
Open a **second PowerShell terminal** from the **repository root**:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
- Default `.env` sets `VITE_USE_MOCK_DATA=true` so the UI runs standalone.
- To connect the UI to the live FastAPI server from Step 1, edit `frontend/.env` to set `VITE_USE_MOCK_DATA=false` and `VITE_API_BASE_URL=http://localhost:8000`, then restart `npm run dev`.

---

## 4. Dashboard Pages (7 Views)

1. **Overview Center (`/`)**: Executive KPI cards, Gate Rail interactive 6-stage replay (`#42` pass vs. `#41` Trivy stop), and Before/After remediation scrubber.
2. **Pipeline Runs (`/runs`)**: Run duration trend chart, filterable run history (`#42` down to `#38`), expandable 6-stage breakdown, and remediation tips.
3. **Findings Catalog (`/findings`)**: Multi-tool filterable security issues list with live NIST NVD CVE lookup modal.
4. **Fix Checklist (`/checklist`)**: P0 / P1 / P2 prioritized tasks with completion progress bar saved in resilient browser storage.
5. **Stage Analysis (`/stages`)**: Per-tool deep dives across all 7 tools (`Gitleaks`, `SonarCloud`, `Checkov`, `Trivy`, `Cosign`, `Kyverno`, `OWASP ZAP`).
6. **Runtime Policy (`/policy`)**: Interactive Kyverno Pod specification simulator (5 attack presets, live YAML generation, admission decision log).
7. **Compliance Evidence (`/evidence`)**: Registry of 7 audit artifacts with SHA-256 digests, payload inspector modal, and download support.

---

## 5. Automated Verification Commands

Run all commands below from the **repository root** unless noted.

### Backend Static Check, API, NVD & Contract Drift Tests (`61 tests`, `97% coverage`)
```powershell
.\backend\.venv\Scripts\python.exe -m compileall -q backend/app
$env:PYTHONPATH = "backend"
.\backend\.venv\Scripts\python.exe -c "import app.main; print('Routes:', len(app.main.app.routes))"
.\backend\.venv\Scripts\python.exe -m pytest backend/tests --cov=backend/app --cov-report=term-missing -v
```

### Frontend Type-Check, Lint, Unit Tests (`22 suites, 113 tests`) & Production Build
```powershell
Set-Location frontend
npm run type-check
npm run lint
npm test
npm run build
Set-Location ..
```

### Playwright End-to-End Browser, Accessibility & Screenshot Suites
First-time browser setup (downloads Playwright Chromium once):
```powershell
Set-Location frontend
npx playwright install chromium
```
Run mock-mode E2E, WCAG accessibility (`42 scans`), and screenshot generation (`21 PNGs` saved to `test-results/screenshots/`):
```powershell
npx playwright test e2e/app.spec.ts e2e/accessibility.spec.ts e2e/screenshots.spec.ts
```
Run Playwright E2E against the live FastAPI backend:
```powershell
$env:PW_API_MODE = "real"
npx playwright test e2e/app.spec.ts
Remove-Item Env:PW_API_MODE -ErrorAction SilentlyContinue
Set-Location ..
```

### Documentation Link & Index Verification
```powershell
.\backend\.venv\Scripts\python.exe scripts/verify_docs.py
```

---

## 6. Documentation Map

- [`docs/00-INDEX.md`](docs/00-INDEX.md) — Master documentation index and update triggers
- [`docs/01-AGENT-INSTRUCTIONS.md`](docs/01-AGENT-INSTRUCTIONS.md) — AI governance, scope guard, and code rules
- [`docs/02-PROJECT-BRIEF.md`](docs/02-PROJECT-BRIEF.md) — Project problem statement and baseline scope
- [`docs/03-SYSTEM-ARCHITECTURE.md`](docs/03-SYSTEM-ARCHITECTURE.md) — System architecture diagrams and API endpoints
- [`docs/04-DESIGN-SYSTEM.md`](docs/04-DESIGN-SYSTEM.md) — Tokens, typography, and WCAG contrast specification
- [`docs/05-FOLDER-STRUCTURE.md`](docs/05-FOLDER-STRUCTURE.md) — Naming rules, directory tree, and full file/folder audit inventory
- [`docs/06-CODE-EXPLANATION.md`](docs/06-CODE-EXPLANATION.md) — Component walkthroughs and viva defense Q&A
- [`docs/07-DEVELOPMENT-LOG.md`](docs/07-DEVELOPMENT-LOG.md) — Append-only chronological engineering log
- [`docs/08-DEPENDENCIES.md`](docs/08-DEPENDENCIES.md) — Package inventory and raw `npm audit` / `pip-audit` records
- [`docs/09-MOCK-DATA-REGISTER.md`](docs/09-MOCK-DATA-REGISTER.md) — Sample vs. real NVD data traceability
- [`docs/10-TEST-CASES-AND-RESULTS.md`](docs/10-TEST-CASES-AND-RESULTS.md) — Test matrix, coverage, and E2E results
- [`docs/13-DOCS-PROTOCOL.md`](docs/13-DOCS-PROTOCOL.md) — Documentation rules and update matrix
