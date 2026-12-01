# GateRail · DevSecOps Policy-as-Code Dashboard

> **Academic Project Title:** DevSecOps Pipeline with Policy-as-Code  
> **Target Cloud Architecture:** Amazon Web Services (AWS)  
> **Full Documentation Index:** [`docs/00-INDEX.md`](docs/00-INDEX.md) | **Documentation Rules:** [`docs/13-DOCS-PROTOCOL.md`](docs/13-DOCS-PROTOCOL.md)

---

## 1. What Is GateRail? (Simple Explanation)

Think of **GateRail** like an **automated 6-step airport security checkpoint for software**.

Normally, developers write application code and upload it straight to a server. If they accidentally leave a password in the code, use an outdated software library with a known security hole, or give a container full admin ("root") powers, hackers can exploit it later.

**GateRail shows how automated security checks ("gates") stop bad code before it ever goes live:**
1. Every time code is updated, an automated pipeline runs **6 security checks** in order — fast checks first, deep checks later.
2. If **any** check finds a serious danger (like a leaked AWS password or the critical Log4Shell bug `CVE-2021-44228`), **the pipeline stops immediately ("fail-secure")** so unsafe code cannot reach users.
3. Even at the final step before running on a server, a **Policy-as-Code** gatekeeper (**Kyverno**) verifies a digital security stamp (**Cosign signature**) and rejects anything untrusted.

### Real Numbers Tracked in This Project
- **Baseline run without security checks (`Run #38`)**: Finished in **32 seconds**, but left **55 tracked security issues** exposed (**12 Critical CVEs**, **4 leaked secrets**, **31 infrastructure misconfigurations**, **5 web alerts**, and **3 unsigned containers**).
- **Hardened run with all 6 security gates (`Run #42`)**: Added **+6m 33s** of automated checks (**7m 05s** total) and eliminated **52 of 55 issues (94.5%)** before deployment (leaving only 3 documented low-risk infrastructure backlog items).

---

## 2. What Is Built Now vs. What Is Not Built Yet

To keep this project honest and transparent for users and reviewers:

### Built and Working in This Repository
- **7-Page Web Dashboard (`frontend/`)**: Interactive website built with React 19, TypeScript, Vite, and Tailwind CSS v4. It works standalone with sample data or connected directly to the local Python backend.
- **FastAPI Backend Server (`backend/`)**: Python REST API with **14 endpoints**, automatic Swagger docs (`/docs`), strict CORS rules, and automated tests verifying that frontend mock numbers never drift away from backend numbers.
- **Real Vulnerability Database (`backend/app/nvd/`)**: Real local SQLite database engine powered by official **NIST National Vulnerability Database (NVD)** JSON archives (indexed locally with **23,501 real CVE records** when loaded), letting you inspect real vulnerabilities like **Log4Shell (`CVE-2021-44228`)** with CVSS scores, CWE weaknesses, and active CISA exploitation alerts.
- **Full Automated Test Suites**: Backend API, hostile-input, contract-drift, and NVD tests (`pytest`), frontend unit tests (`vitest`), headless Chromium browser E2E tests (`Playwright`), accessibility audits (`axe-core`, 42 scans with 0 violations), and documentation link checks (`scripts/verify_docs.py`).

### Not Built Yet (Future Cloud & CI/CD Infrastructure)
- **Live GitHub Actions Workflow YAML** running real scanners automatically on every git push
- **Terraform Cloud Scripts & Live AWS Account Deployment** (ECR, EKS, Secrets Manager, and Terraform)
- **Live Kubernetes + Kyverno Cluster** (currently demonstrated safely in the interactive browser **Policy Simulator** without needing an AWS account)
- **Live Scanner Output Ingestion**: Pipeline run history (`#38`–`#42`), findings catalog, and compliance reports currently come from verified sample data modeling the target pipeline; **NIST NVD CVE lookups** query the real NVD database.

---

## 3. The 7 Security Tools Explained in Everyday Words

| Order | Tool | What Type of Check Is It? | Simple Everyday Explanation |
| :--- | :--- | :--- | :--- |
| **1** | **Gitleaks** | Secret Scanner | Checks code for accidentally committed passwords, AWS access keys, or private tokens before anything else runs (`12s`). |
| **2** | **SonarCloud** | Source Code Scanner (SAST) | Reads the app source code for risky coding mistakes like SQL injection (`45s`). |
| **3** | **Checkov** | Infrastructure Scanner (IaC) | Checks cloud setup scripts (Terraform, Dockerfiles, Kubernetes YAML) for unsafe settings like open ports or root access (`20s`). |
| **4** | **Trivy** | Container Vulnerability Scanner | Inspects the packaged software container and fails immediately if any **CRITICAL** known vulnerability (CVE) is inside (`100s`). |
| **5** | **Cosign** | Digital Signature / Stamp | Signs verified container images keyless via GitHub OIDC (Sigstore Fulcio & Rekor) so nobody can swap an image after build (`22s`). |
| **6** | **Kyverno** | Kubernetes Gatekeeper (Policy-as-Code) | Checks every app starting up in Kubernetes — rejects anything missing a valid Cosign stamp, running as `root`, or from an untrusted registry (`4s`). |
| **7** | **OWASP ZAP** | Live App Security Tester (DAST) | Attacks the running test website safely to verify there are no missing security headers or runtime flaws (`190s`). |

---

## 4. How the Website, Backend, and Database Connect

```text
┌─────────────────────────────────────┐
│   Your Web Browser (localhost:5173) │
│   React Dashboard (7 Interactive    │
│   Pages in Light / Dark Mode)       │
└──────────────────┬──────────────────┘
                   │
      VITE_USE_MOCK_DATA setting?
       ├── true  ──► Uses built-in sample data (mockData.ts)
       └── false ──► Calls HTTP API (http://localhost:8000/api/*)
                             │
                             ▼
┌─────────────────────────────────────┐
│  FastAPI Python Server (:8000)      │
│  ├── /api/summary, /runs, /findings │──► Serves contract-verified data (sample_data.py)
│  ├── /api/policy-decisions, etc.    │
│  └── /api/cves/{cve_id}             │──► Queries real NIST NVD SQLite DB (nvd.sqlite)
└─────────────────────────────────────┘
```

---

## 5. Complete Guide to Every Folder and File Role

Below is a plain-English map of **every folder and file group** in this repository and what job each file performs. For a line-by-line table of **all 169 tracked files and 57 folders**, see [`docs/05-FOLDER-STRUCTURE.md`](docs/05-FOLDER-STRUCTURE.md).

### 5.1 Root Folder (`d:\DevSecops\`)
- **`.gitignore`**: Tells Git which files must **never** be committed — secret `.env` files, downloaded `.sqlite`/`.xz` vulnerability archives, `.zip` files, `node_modules/`, `.venv/`, built `dist/`, and generated `test-results/`.
- **`AGENTS.md`**: Short instruction file pointing AI assistants to read [`docs/01-AGENT-INSTRUCTIONS.md`](docs/01-AGENT-INSTRUCTIONS.md) before making changes.
- **`README.md`**: This guide explaining the project, folder roles, setup steps, and verification commands.
- **`scripts/verify_docs.py`**: Automated helper script that checks every Markdown file to prove zero broken links, zero hardcoded local paths, 100% coverage in `docs/00-INDEX.md`, and no unfinished placeholders.

### 5.2 Backend API & Real NVD Engine (`backend/`)
- **`backend/.env.example`**: Safe template showing which environment settings the server accepts (`ALLOWED_ORIGINS` for browser access and `NVD_DATA_DIR` for SQLite storage) without storing secrets.
- **`backend/requirements.txt`**: Exact pinned list of Python packages needed to run and test the API (`fastapi`, `uvicorn`, `pydantic`, `pydantic-settings`, `httpx`, `pytest`, `pytest-cov`).
- **`backend/requirements-dev.txt`**: Extends `requirements.txt` and adds `pip-audit` so developers can scan Python packages for known vulnerabilities.

#### Application Core (`backend/app/`)
- **`config.py`**: Reads settings (`ALLOWED_ORIGINS`, `NVD_DATA_DIR`) cleanly when the server starts.
- **`main.py`**: Starts the FastAPI app, enables CORS security rules so only allowed browser addresses can call the API, and attaches all route files.
- **`data/sample_data.py`**: Stores the ground-truth dataset for pipeline runs `#38`–`#42`, 6 security stages, 5 tracked metric comparisons, 8 findings, 5 Kyverno decisions, 7 compliance artifacts, and 7 tool deep dives.
- **`models/schemas.py`**: Strict Pydantic data blueprints ensuring every JSON response matches what the TypeScript frontend expects.

#### API Endpoint Routers (`backend/app/routers/`)
Each file handles one specific URL group so code stays small and easy to maintain:
- **`health.py`**: Handles `GET /api/health` — confirms the server is alive.
- **`summary.py`**: Handles `GET /api/summary` — returns KPI tiles, stages, metric improvements (`52 of 55 eliminated`), and timing (`+6m 33s`).
- **`runs.py`**: Handles `GET /api/runs` and `GET /api/runs/{run_id}` — returns pipeline execution history and returns a clean `404` if a run ID does not exist.
- **`findings.py`**: Handles `GET /api/findings` — serves all detected security vulnerabilities and fix instructions.
- **`policy.py`**: Handles `GET /api/policy-decisions` — serves Kubernetes Kyverno admission allow/block events.
- **`evidence.py`**: Handles `GET /api/evidence` — serves sample compliance evidence records (Gitleaks, Checkov, Trivy JSON, OWASP ZAP, SonarCloud, Cosign signature, and Kyverno policy report).
- **`stage_analysis.py`**: Handles `GET /api/stage-analysis` — serves per-tool pass rates, latencies, common mistakes, and viva insights.
- **`cves.py`**: Handles `GET /api/cves/{cve_id}` — validates CVE format (rejects bad input with HTTP `422`), queries local NIST NVD SQLite (`404` if missing), and returns real vulnerability details.

#### NIST NVD Database Module (`backend/app/nvd/`)
- **`loader.py`**: Downloads or reads compressed NIST NVD `.json.xz` feeds, selects the best CVSS score (`v3.1 > v3.0 > v4.0 > v2`, preferring official Primary ratings), extracts CWE weaknesses, and checks CISA Known Exploited Vulnerabilities (KEV).
- **`repository.py`**: Connects safely to `nvd.sqlite` using parameterized SQL queries (preventing SQL injection) to store or look up CVEs cleanly.
- **`schemas.py`**: Defines the exact JSON shape returned for any CVE (`CveDetail`, `CvssMetric`, `NvdStats`).
- **`__main__.py`**: Lets you manage NVD data from PowerShell (`python -m app.nvd load 2021`, `lookup CVE-2021-44228`, `stats`).

#### Backend Automated Tests (`backend/tests/`)
- **`conftest.py`**: Sets up reusable test clients and isolated temporary SQLite databases so tests never need internet access.
- **`test_api.py`**: Runs **15 tests** checking status codes, JSON shapes, CORS rules (accepting localhost, blocking malicious origins), and hostile inputs (long IDs, SQL injection strings, path traversal strings).
- **`test_contract_drift.py`**: Runs **5 automated checks** comparing Python `sample_data.py` side-by-side with TypeScript `mockData.ts` so frontend and backend numbers never go out of sync.
- **`test_nvd.py`**: Runs **41 tests** verifying CVSS scoring priority, archive parsing, SQLite queries, CLI commands, `/api/cves/{id}` edge cases, and Log4Shell accuracy.

### 5.3 Frontend Dashboard (`frontend/`)

#### Configuration & Browser Tests (`frontend/` & `frontend/e2e/`)
- **`.env.example`**: Safe client toggle showing `VITE_USE_MOCK_DATA` (`true` = offline sample data, `false` = live FastAPI backend) and `VITE_API_BASE_URL`.
- **`package.json` & `package-lock.json`**: Lists frontend packages, run scripts (`dev`, `build`, `lint`, `type-check`, `test`), and locks exact tested versions.
- **`index.html` & `public/favicon.svg`**: Main HTML page shell and browser tab shield icon.
- **`vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc`**: Compiler, bundler, TypeScript strictness, formatting, and ESLint accessibility (`jsx-a11y`) configuration.
- **`playwright.config.ts`**: Configures headless Chromium tests and starts both Uvicorn (`127.0.0.1:18000`) and Vite (`127.0.0.1:15173`) automatically on Windows.
- **`e2e/app.spec.ts`**: Tests all 7 routes, navigation, theme/sidebar persistence, `Ctrl+K` command palette focus return, notifications, Gate Rail replay (`#42` & `#41`), Before/After slider, `?simulate=loading`/`error`, keyboard navigation, and live NVD lookup.
- **`e2e/accessibility.spec.ts`**: Runs `@axe-core/playwright` across all 7 pages × light/dark themes × 3 screen widths (`1440px`, `768px`, `390px`) = **42 WCAG audits**.
- **`e2e/screenshots.spec.ts`**: Saves **21 visual verification PNGs** to `test-results/screenshots/`.

#### Application Core (`frontend/src/`)
- **`main.tsx` & `App.tsx`**: Starts React and maps all 7 page URLs (`/`, `/runs`, `/findings`, `/checklist`, `/stages`, `/policy`, `/evidence`).
- **`index.css`**: Holds colors, typography (self-hosted Inter & JetBrains Mono), animations, and Tailwind v4 class-based dark mode (`@custom-variant dark`).
- **`context/ThemeContext.tsx`**: Switches light/dark mode and remembers your choice safely in browser storage.
- **`hooks/useAsync.ts`**: Standardized data loader managing loading skeletons, retryable errors, and URL test flags (`?simulate=loading`, `?simulate=error`).
- **`content/lessons.ts`**: Plain-English takeaways and academic viva defense notes shown on the Overview page.
- **`services/`**:
  - `api.ts`: Handles HTTP requests cleanly, switches mock vs. live mode without silent faking, and throws readable `ApiError` objects.
  - `mockData.ts`: Complete frontend sample dataset verified against Python `sample_data.py` by `test_contract_drift.py`.
  - `summaryService.ts`, `runService.ts`, `findingService.ts`, `cveService.ts`, `stageAnalysisService.ts`, `policyService.ts`, `evidenceService.ts`: Clean per-feature functions used by each page.
- **`types/`**:
  - `models.ts`: TypeScript types matching backend schemas (`Run`, `Finding`, `PolicyDecision`, `EvidenceItem`, `ToolAnalysis`, `CveDetail`).
  - `gateRail.ts`: Visual state types for the interactive Gate Rail animation.
- **`utils/`**:
  - `pipelineTime.ts`: Calculates `+6m 33s` added gate time and `7m 05s` total runtime directly from stage durations.
  - `policyEvaluator.ts`: Pure Kyverno simulator logic testing 4 Kubernetes security rules and generating valid Pod YAML manifests.
  - `storage.ts`: Crash-safe `localStorage` helper with in-memory fallback when browser storage is blocked.
  - `contrast.ts`: Mathematical WCAG luminance calculator verifying accessible text contrast.
- **`components/`**:
  - **`layout/`**: `AppShell.tsx` (overall frame), `Sidebar.tsx` (collapsible nav), `Topbar.tsx` (search trigger, theme toggle, notification bell), `CommandPalette.tsx` (`Ctrl+K` quick jump), `PageHeader.tsx` (breadcrumbs & titles), `NavItem.tsx`.
  - **`gate-rail/`**: `GateRail.tsx` (animated 6-stage fail-secure track) and `BeforeAfterScrubber.tsx` (interactive 0%–100% remediation slider).
  - **`charts/`**: `PipelineDurationChart.tsx` (Recharts area graph) and `RemediationDonutRings.tsx` (SVG tool completion rings).
  - **`common/`**: `KpiCard.tsx`, `SeverityBadge.tsx`, `StatusBadge.tsx`, `SampleDataBadge.tsx`, `LatestRunsCard.tsx`, `LessonsTable.tsx`, `QuickLinkCard.tsx`, `ChartCard.tsx`, `SkeletonLoader.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `Button.tsx`, `Card.tsx`, `Logo.tsx`.
- **`pages/`** (7 feature screens + their child components & Vitest tests):
  - **`overview/`**: `OverviewPage.tsx` — Executive posture, KPI tiles, Gate Rail animation, Before/After scrubber, donut rings, recent runs, and takeaways.
  - **`pipeline-runs/`**: `PipelineRunsPage.tsx`, `PipelineRunsTable.tsx`, `RunStageDetails.tsx`, `FailSecureCallout.tsx`, `runRemediationAdvice.ts` — Searchable runs (`#42`–`#38`) with stage-by-stage pass/fail/aborted breakdown.
  - **`findings/`**: `FindingsPage.tsx`, `FindingCard.tsx`, `CveDetailModal.tsx` — Searchable findings catalog with live NIST NVD intelligence popups.
  - **`fix-checklist/`**: `FixChecklistPage.tsx` — Interactive P0/P1/P2 developer fix checklist with progress tracking saved in browser storage.
  - **`stage-analysis/`**: `StageAnalysisPage.tsx`, `ToolTabNav.tsx`, `ToolMetricsOverview.tsx`, `GateRuleCallout.tsx`, `ToolComparisonVisual.tsx`, `DeveloperPreventionCard.tsx` — Deep-dive tabs for all 7 scanners.
  - **`runtime-policy/`**: `RuntimePolicyPage.tsx`, `PolicySimulator.tsx`, `AdmissionLogTable.tsx`, `KyvernoVivaCallout.tsx` — Interactive Kyverno Pod tester with 5 attack presets, live YAML generator, and cluster admission log.
  - **`evidence/`**: `EvidencePage.tsx`, `EvidenceOverviewCards.tsx`, `EvidenceTable.tsx`, `ArtifactDetailModal.tsx`, `SupplyChainVivaCallout.tsx`, `artifactPayloads.ts` — Audit registry of 7 compliance artifacts with SHA-256 digests, payload modal, copy, and download.

### 5.4 Documentation (`docs/`)
Every specification, diagram, test register, and changelog lives inside [`docs/`](docs/00-INDEX.md), governed by [`docs/13-DOCS-PROTOCOL.md`](docs/13-DOCS-PROTOCOL.md). See Section 8 below for links to every document.

---

## 6. Clean-Room Setup on Windows PowerShell

Tested end-to-end from a fresh clone on Windows 10/11 (`Node v22.21.0`, `npm 10.9.4`, `Python 3.11.9`).

### Step 1: Set Up and Start the Backend (FastAPI)
Open PowerShell in the repository root (`DevSecops`):

```powershell
# 1. Create the Python virtual environment
python -m venv backend/.venv

# 2. Install backend API, test, and security-audit dependencies
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt

# 3. Create your local backend config from the safe example
Copy-Item backend\.env.example backend\.env

# 4. Start the FastAPI server on port 8000
.\backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --port 8000
```

Once running:
- Health check: `http://127.0.0.1:8000/api/health`
- Interactive Swagger API Explorer: `http://127.0.0.1:8000/docs`

> **Optional — Load Real NIST NVD Data (Internet required once):**  
> All tests run offline using fixtures. To enable live CVE inspection inside the UI for historical vulnerabilities (such as `CVE-2021-44228`), download and index NVD feeds into `backend/data/nvd/nvd.sqlite`:
> ```powershell
> $env:PYTHONPATH = "backend"
> .\backend\.venv\Scripts\python.exe -m app.nvd load 2021
> ```

### Step 2: Set Up and Start the Frontend (React + Vite)
Open a **second PowerShell terminal** in the repository root:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
- Out of the box, `frontend/.env` uses `VITE_USE_MOCK_DATA=true` so everything works even without running the backend.
- To connect the UI to your live FastAPI server, change `VITE_USE_MOCK_DATA=false` in `frontend/.env`, keep `VITE_API_BASE_URL=http://localhost:8000`, and restart `npm run dev`.

---

## 7. Automated Verification Commands

Run all commands from the **repository root** unless noted.

### Backend Compile Check, API, Contract Drift & NVD Tests
```powershell
.\backend\.venv\Scripts\python.exe -m compileall -q backend/app
$env:PYTHONPATH = "backend"
.\backend\.venv\Scripts\python.exe -c "import app.main; print('Routes:', len(app.main.app.routes))"
.\backend\.venv\Scripts\python.exe -m pytest backend/tests --cov=backend/app --cov-report=term-missing -v
```
*(In a populated NVD workspace: **61 passed, 97% coverage**. In a clean clone before running `app.nvd load`, `test_cve_real_data_2021_log4shell` skips cleanly: **60 passed, 1 skipped**.)*

### Frontend Type-Check, Lint, Unit Tests with Coverage (22 Suites, 113 Tests) & Build
```powershell
Set-Location frontend
npm run type-check
npm run lint
npm run test:coverage
npm run build
Set-Location ..
```

### Playwright E2E Browser, WCAG Accessibility & Screenshots
First-time browser setup (installs Playwright Chromium once):
```powershell
Set-Location frontend
npx playwright install chromium
```
Run mock-mode E2E (`7 tests`), Axe WCAG audit (`42 scans`), and screenshots (`21 PNGs` saved to `test-results/screenshots/`):
```powershell
npx playwright test e2e/app.spec.ts e2e/accessibility.spec.ts e2e/screenshots.spec.ts
```
Run live-backend Playwright E2E (`8 tests` including live NVD CVE query):
```powershell
$env:PW_API_MODE = "real"
npx playwright test e2e/app.spec.ts
Remove-Item Env:PW_API_MODE -ErrorAction SilentlyContinue
Set-Location ..
```

### Documentation Link, Index & Security Checks
```powershell
.\backend\.venv\Scripts\python.exe scripts/verify_docs.py
.\backend\.venv\Scripts\pip-audit.exe -r backend/requirements.txt
Set-Location frontend; npm audit; Set-Location ..
```

---

## 8. Documentation Index

- [`docs/00-INDEX.md`](docs/00-INDEX.md) — Master documentation index and update rules
- [`docs/01-AGENT-INSTRUCTIONS.md`](docs/01-AGENT-INSTRUCTIONS.md) — Scope rules, code standards, and review rules
- [`docs/02-PROJECT-BRIEF.md`](docs/02-PROJECT-BRIEF.md) — Problem statement, toolchain, and academic baseline
- [`docs/03-SYSTEM-ARCHITECTURE.md`](docs/03-SYSTEM-ARCHITECTURE.md) — Mermaid architecture diagrams and API contract
- [`docs/04-DESIGN-SYSTEM.md`](docs/04-DESIGN-SYSTEM.md) — Visual tokens, typography, and WCAG contrast guide
- [`docs/05-FOLDER-STRUCTURE.md`](docs/05-FOLDER-STRUCTURE.md) — Naming rules, folder tree, and complete 168-file inventory
- [`docs/06-CODE-EXPLANATION.md`](docs/06-CODE-EXPLANATION.md) — Plain-English code walkthroughs and viva defense Q&A
- [`docs/07-DEVELOPMENT-LOG.md`](docs/07-DEVELOPMENT-LOG.md) — Chronological engineering log (`DL-001` onward)
- [`docs/08-DEPENDENCIES.md`](docs/08-DEPENDENCIES.md) — Dependency explanations and raw `npm audit` / `pip-audit` records
- [`docs/09-MOCK-DATA-REGISTER.md`](docs/09-MOCK-DATA-REGISTER.md) — Inventory of sample vs. real NVD data consumers
- [`docs/10-TEST-CASES-AND-RESULTS.md`](docs/10-TEST-CASES-AND-RESULTS.md) — Complete test register across Pytest, Vitest, Playwright, and Axe
- [`docs/11-GLOSSARY.md`](docs/11-GLOSSARY.md) — Plain-English glossary of DevSecOps, security, and testing terms
- [`docs/12-USER-GUIDE.md`](docs/12-USER-GUIDE.md) — Step-by-step user guide for shortcuts, 7 views, and simulators
- [`docs/13-DOCS-PROTOCOL.md`](docs/13-DOCS-PROTOCOL.md) — Rules keeping documentation synchronized
