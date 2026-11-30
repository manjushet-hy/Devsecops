# Repository Folder Structure & File Index

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M1 (Docs Migration), commit pending

This document provides a complete directory tree of the repository and a file index explaining what each file contains and why it exists.

---

## 1. Directory Tree

```
DevSecops/
├── .gitignore                          # Git ignore rules for secrets, build outputs, node_modules
├── AGENTS.md                           # Root stub pointing to docs/01-AGENT-INSTRUCTIONS.md
├── README.md                           # Root onboarding guide with Windows PowerShell commands
├── docs/                               # Unified documentation directory (DOCS_PROTOCOL.md)
│   ├── 00-INDEX.md                     # Map of all documentation files and update triggers
│   ├── 01-AGENT-INSTRUCTIONS.md        # Governance, scope guard, and code standards
│   ├── 02-PROJECT-BRIEF.md             # Project requirements, pipeline gates, and viva goals
│   ├── 03-SYSTEM-ARCHITECTURE.md       # Mermaid architecture diagrams & API contracts
│   ├── 04-DESIGN-SYSTEM.md             # Tokens, components, palette, and contrast audit
│   ├── 05-FOLDER-STRUCTURE.md          # Repository tree and file-by-file index
│   ├── 06-CODE-EXPLANATION.md          # Component, module, and hook technical defense
│   ├── 07-DEVELOPMENT-LOG.md           # Append-only engineering log (DL-001 onward)
│   ├── 08-DEPENDENCIES.md              # Package manifest and npm audit records
│   ├── 09-MOCK-DATA-REGISTER.md        # Inventory of all mock and real datasets, consumer components, and backend mapping
│   ├── 10-TEST-CASES-AND-RESULTS.md    # Master register of all backend & frontend test cases and execution results
│   ├── DOCS_PROTOCOL.md                # Permanent documentation governance protocol
│   ├── design/                         # Design references and specifications
│   │   ├── DESIGN_BRIEF_v2.md          # Commercial dashboard design brief
│   │   ├── Screenshot 2026-11-22 115703.png
│   │   ├── Screenshot 2026-11-22 115721.png
│   │   └── Screenshot 2026-11-22 115744.png
│   ├── review/                         # Milestone review packs (M{n}-review.md)
│   └── screenshots/                    # Milestone visual evidence captures
├── frontend/                           # GateRail frontend dashboard application
│   ├── .env.example                    # Non-sensitive client environment template
│   ├── .prettierrc                     # Prettier deterministic formatting rules
│   ├── eslint.config.js                # ESLint flat configuration (TS, React Hooks, a11y)
│   ├── index.html                      # Semantic HTML5 entry point
│   ├── package.json                    # Package metadata, scripts, and dependencies
│   ├── package-lock.json               # Deterministic dependency lockfile
│   ├── tsconfig.json                   # TypeScript project references root
│   ├── tsconfig.app.json               # Application code TypeScript strict config
│   ├── tsconfig.node.json              # Build tooling TypeScript configuration
│   ├── vite.config.ts                  # Vite config (Tailwind v4, React, Vitest)
│   ├── public/                         # Static web assets (favicon, icons)
│   └── src/
│       ├── main.tsx                    # React DOM client mounting script
│       ├── App.tsx                     # Router outlet & ThemeProvider container
│       ├── index.css                   # Tailwind v4 theme tokens & typography imports
│       ├── context/                    # React Context providers (ThemeContext)
│       ├── content/                    # Qualitative content & takeaways (lessons.ts)
│       ├── hooks/                      # Custom React hooks (useAsync)
│       ├── utils/                      # Utilities (contrast, pipelineTime, safeStorage, policyEvaluator)
│       │   └── __tests__/              # Pure functions test suite (contrast, pipelineTime, policyEvaluator)
│       ├── types/                      # TypeScript domain models (models.ts, missionControl.ts)
│       ├── data/                       # Static typed mock datasets (legacy fallback)
│       ├── services/                   # Abstracted API & services layer (api, mockData, summaryService, runService, findingService, cveService, stageAnalysisService, policyService)
│       │   └── __tests__/              # API transport & real switching test suite (api.test.ts)
│       ├── components/                 # UI components
│       │   ├── charts/                 # Visualizations (RemediationDonutRings, PipelineDurationChart)
│       │   ├── common/                 # Primitives (KpiCard, Badges, States, EmptyState, SkeletonLoader, LessonsTable)
│       │   ├── layout/                 # Shell (AppShell, Sidebar, Topbar, PageHeader, NavItem, CommandPalette)
│       │   └── mission-control/        # Signature interactions (GateRail, BeforeAfterScrubber)
│       ├── pages/                      # 7 Application Views
│       │   ├── Overview/               # Main operations center view
│       │   ├── PipelineRuns/           # Pipeline Runs execution audit view (Milestone M3)
│       │   │   ├── PipelineRunsPage.tsx # Master page with metrics, chart, and table
│       │   │   ├── types.ts            # Run filter and stage evaluation domain types
│       │   │   ├── content/
│       │   │   │   └── runRemediationAdvice.ts # Gate failure root causes and avoidance guidance
│       │   │   ├── components/
│       │   │   │   ├── PipelineRunsTable.tsx   # Searchable runs table with row expansion
│       │   │   │   ├── RunStageDetails.tsx     # 6-stage execution breakdown and failure advice
│       │   │   │   └── FailSecureCallout.tsx   # Academic viva note on fail-secure gate ordering
│       │   │   └── __tests__/
│       │   │       └── PipelineRunsPage.test.tsx # 5 automated integration tests
│       │   ├── Findings/               # Security findings view (Milestone M4)
│       │   │   ├── FindingsPage.tsx    # Multi-tool filterable & searchable findings catalog
│       │   │   ├── components/
│       │   │   │   ├── FindingCard.tsx # Detailed card with file coords, impact, & fix advice
│       │   │   │   └── CveDetailModal.tsx # Live NVD intelligence modal (CVSS, KEV, CWEs)
│       │   │   └── __tests__/
│       │   │       └── FindingsPage.test.tsx # 6 automated integration tests
│       │   ├── StageAnalysis/          # Per-tool deep-dive analysis view (Milestone M5)
│       │   │   ├── StageAnalysisPage.tsx # Master audit page with 7 tool tabs, gate rules, & viva insights
│       │   │   ├── components/
│       │   │   │   ├── ToolTabNav.tsx  # Horizontal 7-tool tab navigation with keyboard accessibility
│       │   │   │   ├── ToolMetricsOverview.tsx # 4 KPI cards (delta, pass rate, latency, critical resolved)
│       │   │   │   ├── GateRuleCallout.tsx # Mandatory gate criterion with fail-secure abort mechanism
│       │   │   │   ├── ToolComparisonVisual.tsx # Visual before vs after comparison bars & delta summary
│       │   │   │   └── DeveloperPreventionCard.tsx # Common mistake, avoidance advice, and viva defense rationale
│       │   │   └── __tests__/
│       │   │       └── StageAnalysisPage.test.tsx # 5 automated integration tests
│       │   ├── FixChecklist/           # Prioritized remediation checklist view (Milestone M4)
│       │   │   ├── FixChecklistPage.tsx # P0/P1/P2 task groups with progress bar & safeStorage
│       │   │   └── __tests__/
│       │   │       └── FixChecklistPage.test.tsx # 4 automated integration tests
│       │   ├── RuntimePolicy/          # Kyverno admission policy simulator view (Milestone M6)
│       │   │   ├── RuntimePolicyPage.tsx # Master view with KPI cards, simulator, log table, & viva callout
│       │   │   ├── components/
│       │   │   │   ├── PolicySimulator.tsx # Interactive pod spec controls with 5 presets & real-time evaluation
│       │   │   │   ├── AdmissionLogTable.tsx # Searchable and filterable Kyverno admission decision log
│       │   │   │   └── KyvernoVivaCallout.tsx # Academic defense callout (Kyverno vs OPA, Webhook flow, Enforce mode)
│       │   │   └── __tests__/
│       │   │       └── RuntimePolicyPage.test.tsx # 6 automated integration tests
│       │   └── Evidence/               # Compliance audit artifacts view (Milestone M7)
│       │       ├── EvidencePage.tsx    # Master compliance evidence view with KPIs, table, & modal
│       │       ├── content/
│       │       │   └── artifactPayloads.ts # Mock payloads for Cosign, SARIF, Checkov, ZAP, Kyverno
│       │       ├── components/
│       │       │   ├── EvidenceOverviewCards.tsx # 4 KPI cards (Artifacts, Integrity, SLSA, Retention)
│       │       │   ├── EvidenceTable.tsx   # Searchable & filterable official audit artifacts table
│       │       │   ├── ArtifactDetailModal.tsx # Raw payload inspector with SHA-256 copy & download
│       │       │   └── SupplyChainVivaCallout.tsx # Academic defense callout on SLSA Level 3 & WORM
│       │       └── __tests__/
│       │           └── EvidencePage.test.tsx # 6 automated integration tests
│       └── test/                       # Vitest test setup and mock helpers
├── backend/                            # FastAPI REST API Backend (Milestone B1)
│   ├── .env.example                    # Non-sensitive backend environment configuration template
│   ├── requirements.txt                # Pinned Python dependencies (FastAPI, Pydantic, Uvicorn, Pytest, HTTPX)
│   ├── app/                            # Application package
│   │   ├── __init__.py                 # Package marker
│   │   ├── main.py                     # FastAPI application factory, router mount & CORS middleware
│   │   ├── config.py                   # Pydantic Settings configuration & environment parser
│   │   ├── models/                     # Domain schemas
│   │   │   ├── __init__.py
│   │   │   └── schemas.py              # Pydantic models matching frontend TS contracts 1:1
│   │   ├── data/                       # Sample data repository
│   │   │   ├── __init__.py
│   │   │   └── sample_data.py          # Ground-truth sample data (runs, stages, KPIs, timing, findings)
│   │   ├── routers/                    # Endpoint route controllers
│   │   │   ├── __init__.py
│   │   │   ├── cves.py                 # GET /api/cves/{cve_id} endpoint (Milestone B2)
│   │   │   ├── health.py               # GET /api/health endpoint
│   │   │   ├── summary.py              # GET /api/summary endpoint
│   │   │   ├── runs.py                 # GET /api/runs & GET /api/runs/{id} endpoints
│   │   │   ├── findings.py             # GET /api/findings endpoint
│   │   │   ├── policy.py               # GET /api/policy-decisions endpoint
│   │   │   ├── evidence.py             # GET /api/evidence endpoint
│   │   │   └── stage_analysis.py       # GET /api/stage-analysis endpoint
│   │   └── nvd/                        # NVD Ingestion & Lookup Package (Milestone B2)
│   │       ├── __init__.py             # NVD package exports
│   │       ├── __main__.py             # CLI interface (load, lookup, stats)
│   │       ├── loader.py               # Feed download, validation, decompression, and parsing
│   │       ├── repository.py           # SQLite schema, idempotent save, and read-only query
│   │       └── schemas.py              # Pydantic schemas for CVE records and NVD stats
│   ├── data/                           # [Gitignored] Local NVD archives & SQLite databases
│   │   └── nvd/
│   │       ├── CVE-2021.json.xz        # Downloaded 2021 NVD feed archive (~7 MB)
│   │       └── nvd.sqlite              # Local SQLite database (indexed CVEs)
│   └── tests/                          # Automated Pytest suite
│       ├── __init__.py
│       ├── conftest.py                 # TestClient fixture
│       ├── test_api.py                 # 12 core API contract and CORS tests
│       └── test_nvd.py                 # 41 NVD unit, CLI, API and real-data tests
├── app/                                # [Planned] Intentionally vulnerable demo microservice
├── terraform/                          # [Planned] AWS Infrastructure as Code
└── k8s/                                # [Planned] Kubernetes manifests & Kyverno policies
```

---

## 2. File Index

| File Path | What It Contains | Why It Exists |
| :--- | :--- | :--- |
| `.gitignore` | Ignore rules for keys, credentials, `.env*`, build outputs, logs, and `node_modules`. | Prevents accidental commits of secrets, runtime artifacts, and dependencies. |
| `AGENTS.md` | 5-line stub pointing to `docs/01-AGENT-INSTRUCTIONS.md`. | Standard agent entry point at repo root for automated IDE tools. |
| `README.md` | Windows PowerShell setup instructions, verification commands, and architecture summary. | Primary developer and examiner onboarding document at repo root. |
| `docs/00-INDEX.md` | Catalog of all documentation files with single-line purpose and update trigger. | Central navigational index for the structured `docs/` architecture. |
| `docs/01-AGENT-INSTRUCTIONS.md` | Complete rules, scope guard, code standards, and review pack protocol. | Enforces strict scope limits and coding standards across all AI agent sessions. |
| `docs/02-PROJECT-BRIEF.md` | Detailed project specification, AWS architecture, tools, and academic goals. | Single source of truth for the academic final-year project requirements. |
| `docs/03-SYSTEM-ARCHITECTURE.md` | Mermaid diagrams (pipeline, frontend layers, scanner data flow) and API contracts. | Architectural viva defense reference demonstrating end-to-end data pipelines. |
| `docs/04-DESIGN-SYSTEM.md` | Palette tokens, typography, component patterns, and WCAG AA contrast audit ratios. | Design specification ensuring visual consistency and accessibility compliance. |
| `docs/05-FOLDER-STRUCTURE.md` | This file: repository tree and comprehensive file index. | Explains directory organization and purpose of every file to examiners. |
| `docs/06-CODE-EXPLANATION.md` | Technical explanations, data flows, accessibility, and viva Q&A for all components. | Explains the "why" and mechanics of every frontend module for viva defense. |
| `docs/07-DEVELOPMENT-LOG.md` | Append-only history of milestones, features, changes, and architectural decisions. | Historical audit trail proving authentic iterative development. |
| `docs/08-DEPENDENCIES.md` | Complete package manifest with versions, justifications, and security audit records. | Documents why each dependency was chosen over alternatives and tracks CVE hygiene. |
| `docs/09-MOCK-DATA-REGISTER.md` | Inventory of all mock and real datasets, consumer components, and backend mapping. | Tracks transition from mock datasets to future live FastAPI endpoints and external feeds. |
| `docs/10-TEST-CASES-AND-RESULTS.md` | Master register of all backend (Pytest) and frontend (Vitest) test specifications, assertions, and execution results. | Single source of truth for test verification, mock data inventory, and contract testing. |
| `docs/DOCS_PROTOCOL.md` | Permanent protocol governing the multi-file documentation architecture. | Preserves document integrity and update discipline across tasks. |
| `backend/.env.example` | Configuration template for FastAPI server port, host, environment, and CORS origins. | Safe template for backend configuration without committing secrets. |
| `backend/requirements.txt` | Strictly pinned Python dependency manifest (FastAPI, Uvicorn, Pydantic, HTTPX, Pytest). | Ensures deterministic and reproducible Python environment for backend execution. |
| `backend/app/main.py` | FastAPI application instance, CORS middleware, router registration, and root endpoint. | Central backend entry point running on port 8000. |
| `backend/app/config.py` | Settings class using Pydantic Settings with CORS origins parsing. | Parses `.env` configuration safely with sensible development defaults. |
| `backend/app/models/schemas.py` | Pydantic v2 schemas mirroring frontend TypeScript contracts 1:1. | Enforces strict validation and serialization for API requests and responses. |
| `backend/app/data/sample_data.py` | Ground-truth sample data (5 runs, 6 stages, 4 KPIs, timing, 8 findings, 5 policies, 5 evidence, 7 tool analyses). | Powers backend responses with exact fidelity to frontend ground-truth figures. |
| `backend/app/routers/cves.py` | CVE router serving GET /api/cves/{cve_id} returning enriched NVD data with 404/422 validation. | Provides instant CVE lookups for detected vulnerabilities with read-only DB access. |
| `backend/app/routers/health.py` | Health check router serving GET /api/health with status, version, timestamp, and mode. | Used by monitors and Docker/Kube probes to verify service readiness. |
| `backend/app/routers/summary.py` | Summary router serving GET /api/summary with KPIs, timing, and before/after metrics. | Primary API endpoint consumed by OverviewPage and KPI cards. |
| `backend/app/routers/runs.py` | Runs router serving GET /api/runs (list) and GET /api/runs/{id} (detail with 404 handler). | Provides execution run history (#42 down to #38 baseline). |
| `backend/app/routers/findings.py` | Findings router serving GET /api/findings with 8 findings across all tools. | Powers future Findings catalog and Fix checklist views. |
| `backend/app/routers/policy.py` | Policy router serving GET /api/policy-decisions with Kyverno admission decisions. | Powers future Runtime policy simulator and audit logs. |
| `backend/app/routers/evidence.py` | Evidence router serving GET /api/evidence with cryptographic signatures and scan logs. | Powers future Evidence artifact download view. |
| `backend/app/routers/stage_analysis.py` | Stage analysis router serving GET /api/stage-analysis with per-tool pass rates and advice. | Powers future Stage analysis tool tabs. |
| `backend/app/nvd/loader.py` | Feed downloader, format validator, .xz decompressor, and metric/row extractor. | Ingests NVD JSON feeds into normalized SQLite rows. |
| `backend/app/nvd/repository.py` | SQLite database manager providing idempotent insertion and read-only parameterized queries. | Isolates data access and enforces parameterized queries for SQL injection safety. |
| `backend/app/nvd/schemas.py` | Pydantic models for CVE details, CVSS scoring, CISA KEV exploitation, and NVD stats. | Enforces strict API serialization and validation for CVE queries. |
| `backend/app/nvd/__main__.py` | CLI tool for loading feeds, looking up CVEs, and reporting database statistics. | Standalone administrative CLI (`python -m app.nvd`). |
| `backend/tests/conftest.py` | Pytest fixtures providing synchronous TestClient instance. | Configures lightweight testing client without opening network sockets. |
| `backend/tests/test_api.py` | 12 automated test cases verifying status codes, schema shapes, 404s, and CORS headers. | Asserts API contract fidelity with 100% pass rate. |
| `backend/tests/test_nvd.py` | 41 automated test cases for NVD metric hierarchy, archive decompression, repository, CLI, and /api/cves/{cve_id}. | Asserts NVD ingestion engine and CVE API contracts with 96% coverage. |
| `frontend/src/services/__tests__/api.test.ts` | 8 frontend unit tests verifying mock/real switching, no silent fallback, and error handling. | Asserts frontend transport layer behavior and error resilience. |
| `frontend/.env.example` | Template demonstrating safe `VITE_` variables with placeholder values. | Provides local configuration guidance without exposing secret keys. |
| `frontend/.prettierrc` | Formatting rules (single quotes, 2-space indentation, trailing commas). | Enforces deterministic formatting across the frontend codebase. |
| `frontend/eslint.config.js` | ESLint flat configuration for TypeScript, React Hooks, and JSX accessibility. | Catches syntax bugs, unused imports, and accessibility violations at compile time. |
| `frontend/index.html` | HTML entry point with metadata, viewport, and title "GateRail · DevSecOps Policy-as-Code". | Web entry point for Vite application mounting. |
| `frontend/package.json` | Package manifest defining scripts, dependencies, and metadata (`gaterail-dashboard`). | Defines frontend build scripts and dependency graph. |
| `frontend/package-lock.json` | Deterministic lockfile pinning exact dependency versions. | Ensures reproducible installs across development and CI environments. |
| `frontend/tsconfig.json` | Root TypeScript configuration file. | Coordinates TypeScript compiler settings across app and node scripts. |
| `frontend/tsconfig.app.json` | TypeScript configuration for `src/` application code. | Enforces strict type checking across React components and services. |
| `frontend/tsconfig.node.json` | TypeScript configuration for build tooling (`vite.config.ts`). | Type-checks Vite configuration and build scripts. |
| `frontend/vite.config.ts` | Vite configuration embedding React, Tailwind v4, and Vitest. | Fast development server and production bundler configuration. |
| `frontend/src/main.tsx` | React client entry point rendering `<App />` to DOM root. | Initializes React virtual DOM. |
| `frontend/src/App.tsx` | Client router wrapping `ThemeProvider` and all 7 page routes. | Coordinates routing and theme state for the application. |
| `frontend/src/index.css` | Tailwind CSS v4 `@theme` design tokens and self-hosted Inter and JetBrains Mono fonts. | Central design token definitions, fonts, and animation keyframes. |
| `frontend/src/utils/storage.ts` | Defensive `localStorage` wrapper with try/catch and in-memory fallback. | Protects the application from crashing in privacy-restricted browser environments. |
| `frontend/src/utils/contrast.ts` | WCAG 2.1 relative luminance and automated contrast audit calculator. | Eliminates manual contrast calculations and verifies token compliance. |
| `frontend/src/utils/pipelineTime.ts` | Pure functions deriving pipeline timing and stage duration overhead. | Calculates +6m 33s gate overhead and 7m 05s total runtime with unit tests. |
| `frontend/src/utils/policyEvaluator.ts` | Pure functional simulator evaluating Kubernetes Pod specs against 4 Kyverno admission rules. | Pure logic engine powering real-time admission simulator and Pod manifest YAML generation. |
| `frontend/src/utils/__tests__/policyEvaluator.test.ts` | 8 automated unit tests verifying Kyverno policy rules, combinations, and YAML generation. | Asserts pure evaluator fidelity and edge case coverage with 100% pass rate. |
| `frontend/src/hooks/useAsync.ts` | Standardized asynchronous state manager coordinating loading, data, and error lifecycle. | Powers data fetching, loading skeletons, and error retries across views. |
| `frontend/src/services/api.ts` | API transport layer with strict mock/real mode switching and simulation flags. | Connects to FastAPI backend with zero silent fallback to mock. |
| `frontend/src/services/mockData.ts` | Central mock data repository providing ground-truth metrics, stages, and runs. | Powers mock mode responses matching real FastAPI JSON contracts. |
| `frontend/src/services/summaryService.ts` | Summary service exposing GET /api/summary contract. | Provides aggregated KPIs, timing summaries, and tool remediations. |
| `frontend/src/services/runService.ts` | Run service exposing GET /api/runs and GET /api/runs/{id} contracts. | Provides pipeline run histories and stage execution details. |
| `frontend/src/services/findingService.ts` | Finding service exposing GET /api/findings contract. | Powers security findings catalog and remediation fix checklist. |
| `frontend/src/services/cveService.ts` | CVE intelligence service exposing live GET /api/cves/{cve_id} lookup. | Connects findings to local NIST NVD database with real CVSS, CWEs, and CISA KEV data. |
| `frontend/src/services/stageAnalysisService.ts` | Stage analysis service exposing GET /api/stage-analysis contract. | Retrieves per-tool metrics, gate rules, durations, and remediation guidance. |
| `frontend/src/services/policyService.ts` | Kyverno policy decisions service exposing GET /api/policy-decisions contract. | Powers runtime admission decision log and filter queries. |
| `frontend/src/services/evidenceService.ts` | Compliance evidence service exposing GET /api/evidence contract. | Retrieves cryptographic signatures, SARIF scans, and audit artifacts. |
| `frontend/src/content/lessons.ts` | Qualitative lessons from the results with viva defense notes. | Provides academic commentary hydrated with dynamic metric numbers. |
| `frontend/src/types/models.ts` | Formal TypeScript domain models for stages, runs, metrics, and findings. | Type-safe API contracts for the entire application. |
| `frontend/src/context/ThemeContext.tsx` | Theme state provider managing light/dark mode and persistence. | Manages dark mode toggle and syncs `dark` class to `<html>`. |
| `frontend/src/types/missionControl.ts` | TypeScript interfaces for stages, runs, metrics, and gate nodes. | Type-safe domain models for pipeline simulation and before/after comparisons. |
| `frontend/src/data/missionControlData.ts` | Static typed data for stages, runs (#42–#38), and 5 before/after security metrics. | Provides consistent baseline and remediated metrics for dashboard components. |
| `frontend/src/components/common/Button.tsx` | Accessible button with focus rings and brand variants. | Standard interactive button primitive. |
| `frontend/src/components/common/Card.tsx` | Card container with rounded corners and subtle border/shadow. | Reusable surface container for dashboard cards. |
| `frontend/src/components/common/EmptyState.tsx` | Generic empty state component with contextual icon and optional call-to-action. | Restored for query/filter empty states across all pages. |
| `frontend/src/components/common/SkeletonLoader.tsx` | Accessible loading shimmer placeholder with `role="status"` and `aria-busy="true"`. | Restored to prevent layout shift during asynchronous data loading. |
| `frontend/src/components/common/LessonsTable.tsx` | Comparative analysis table and cards with expandable viva defense guidance. | Translates quantitative metrics into defendable engineering takeaways. |
| `frontend/src/components/common/ErrorState.tsx` | Accessible error alert box with retry button. | Displays fetch errors with retry trigger. |
| `frontend/src/components/common/KpiCard.tsx` | KPI metric card featuring count-up, gradient background, and tool provenance. | Highlights primary security indicators on Overview and detail pages. |
| `frontend/src/components/common/PlaceholderEmptyState.tsx` | Designed placeholder with custom inline SVG illustrations for upcoming milestones. | Clean, non-distracting placeholder for views pending implementation. |
| `frontend/src/components/common/SampleDataBadge.tsx` | Visual indicator that data is served from typed mock sources. | Fulfills requirement to indicate mock status until FastAPI backend is live. |
| `frontend/src/components/common/SeverityBadge.tsx` | Accessible multi-modal severity badge (color + text label + semantic icon). | WCAG AA compliant indicator for Critical, High, Medium, Low findings. |
| `frontend/src/components/common/StatusBadge.tsx` | Pipeline and gate status badge (Passed, Failed, Running, Skipped). | Displays gate status on runs and pipeline nodes. |
| `frontend/src/components/layout/AppShell.tsx` | Master responsive layout shell coordinating Sidebar, Topbar, and content Outlet. | Provides consistent navigation, search, and responsive layout across all pages. |
| `frontend/src/components/layout/Sidebar.tsx` | Collapsible light sidebar with grouped sections (Dashboard, Analysis, Reports). | Primary navigation component with active soft blue pill. |
| `frontend/src/components/layout/Topbar.tsx` | Top bar with search (Ctrl+K), fullscreen, theme toggle, notifications, user chip. | Header containing search, notifications, user profile, and system utilities. |
| `frontend/src/components/layout/NavItem.tsx` | Accessible NavLink wrapper with active state styling. | Individual navigation item inside the sidebar. |
| `frontend/src/components/layout/PageHeader.tsx` | Breadcrumb, page title (H1), and one-line plain-English description. | Standardized header container rendered at the top of each view. |
| `frontend/src/components/layout/CommandPalette.tsx` | Accessible `Ctrl+K` navigation dialog with search filtering and focus trap. | Quick-access keyboard command palette. |
| `frontend/src/components/mission-control/GateRail.tsx` | 6-stage interactive gate rail with moving glowing packet, run chips, and replay. | Signature interaction demonstrating fail-secure pipeline execution. |
| `frontend/src/components/mission-control/BeforeAfterScrubber.tsx` | Interactive slider with morphing metric bars, derived headline, and time pill. | Signature interaction demonstrating before-and-after vulnerability remediation. |
| `frontend/src/pages/Overview/OverviewPage.tsx` | Overview operations center view uniting KPI cards, quick-links, and gate rail. | Central dashboard landing view for pipeline summary metrics. |
| `frontend/src/pages/PipelineRuns/PipelineRunsPage.tsx` | Pipeline runs execution audit page uniting duration trends, runs table, and fail-secure callout. | Master operational view for CI/CD runs (#42 to #38 baseline) and gate decisions. |
| `frontend/src/pages/PipelineRuns/types.ts` | TypeScript domain types for filter pills, expanded runs, and stage evaluation. | Provides type contracts for the pipeline runs component tree. |
| `frontend/src/pages/PipelineRuns/content/runRemediationAdvice.ts` | Detailed gate failure root causes, security impacts, and avoidance checklists. | Supplies actionable developer advice for failed runs (#41, #40, #39). |
| `frontend/src/pages/PipelineRuns/components/PipelineRunsTable.tsx` | Searchable, filterable CI/CD execution table with expandable rows and keyboard navigation. | Renders historical runs with outcome pills, search filter, and gate details toggle. |
| `frontend/src/pages/PipelineRuns/components/RunStageDetails.tsx` | 6-stage execution breakdown with visual stage status, timings, and failure advice cards. | Visualizes gate-by-gate pipeline execution and fail-secure abort states. |
| `frontend/src/pages/PipelineRuns/components/FailSecureCallout.tsx` | Academic viva callout explaining the fail-secure gate ordering principle and compute savings. | Provides theoretical defense context for pipeline gate ordering. |
| `frontend/src/pages/PipelineRuns/__tests__/PipelineRunsPage.test.tsx` | 5 automated Vitest/RTL tests verifying loading, filtering, search, row expansion, and retry. | Asserts UI interaction fidelity and error resilience with 100% pass rate. |
| `frontend/src/pages/Findings/FindingsPage.tsx` | Master security findings catalog view with search, tool filter pills, severity filters, and live NVD modal integration. | Primary developer view for inspecting detected vulnerabilities across all 5 scanners. |
| `frontend/src/pages/Findings/components/FindingCard.tsx` | Finding card component rendering multi-modal severity badges, file coordinates, impact, and fix guidance. | Reusable presentation card for individual security issues. |
| `frontend/src/pages/Findings/components/CveDetailModal.tsx` | Modal dialog displaying live NIST NVD vulnerability details (CVSS 10.0, CISA KEV banner, CWE taxonomy). | Provides authoritative vulnerability intelligence without leaving the dashboard. |
| `frontend/src/pages/Findings/__tests__/FindingsPage.test.tsx` | 6 automated Vitest/RTL tests verifying loading, tool filtering, severity filtering, search, and live NVD modal trigger. | Asserts findings catalog UI behavior and error resilience with 100% pass rate. |
| `frontend/src/pages/FixChecklist/FixChecklistPage.tsx` | Prioritized remediation checklist view with P0, P1, P2 urgency groups, progress bar, and safeStorage persistence. | Interactive workflow tool for developers to track and resolve gate-blocking issues. |
| `frontend/src/pages/FixChecklist/__tests__/FixChecklistPage.test.tsx` | 4 automated Vitest/RTL tests verifying P0/P1/P2 grouping, progress bar, checkbox toggling, and open-only filtering. | Asserts fix checklist interactivity and persistent storage with 100% pass rate. |
| `frontend/src/pages/StageAnalysis/StageAnalysisPage.tsx` | Master tool deep-dive audit view uniting 7 tool tabs, metric cards, gate rules, visual comparison bars, and prevention advice. | Primary operational view for inspecting tool-specific gate policies and flaw remediation. |
| `frontend/src/pages/StageAnalysis/components/ToolTabNav.tsx` | Accessible horizontal tool tab navigation bar for all 7 scanners with keyboard navigation and pass rate badges. | Coordinates active tool selection across Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, and ZAP. |
| `frontend/src/pages/StageAnalysis/components/ToolMetricsOverview.tsx` | 4-card KPI summary displaying flaw delta, pass rate, scan duration, and critical resolved for the active tool. | Provides rapid quantitative audit metrics for the selected pipeline stage. |
| `frontend/src/pages/StageAnalysis/components/GateRuleCallout.tsx` | Mandatory gate criterion card detailing fail-secure exit conditions and quick catalog navigation. | Documents exact CI/CD gate criteria and pipeline blocking behavior. |
| `frontend/src/pages/StageAnalysis/components/ToolComparisonVisual.tsx` | Visual before-and-after vulnerability comparison bars showing proportion eliminated vs backlog remaining. | Highlights measurable security improvements between baseline #38 and release #42. |
| `frontend/src/pages/StageAnalysis/components/DeveloperPreventionCard.tsx` | Root cause prevention card detailing common developer mistakes, avoidance practices, and academic viva defense insights. | Equips students and developers with theoretical defense rationales and clean-code guidance. |
| `frontend/src/pages/StageAnalysis/__tests__/StageAnalysisPage.test.tsx` | 5 automated Vitest/RTL tests verifying loading, tab switching, Checkov backlog visualization, ?tool= URL deep-linking, and error recovery. | Asserts stage analysis UI fidelity and resilience with 100% pass rate. |
| `frontend/src/pages/RuntimePolicy/RuntimePolicyPage.tsx` | Master view uniting admission KPI indicators, interactive pod spec controls, cluster admission log, and viva callout. | Master operational view for simulating and auditing Kyverno runtime admission policies. |
| `frontend/src/pages/RuntimePolicy/components/PolicySimulator.tsx` | Interactive Kubernetes Pod specification simulator with 5 presets, live controls, real-time evaluation banner, rule checks, and Pod YAML preview. | Hands-on simulator demonstrating admission control behavior without cluster access. |
| `frontend/src/pages/RuntimePolicy/components/AdmissionLogTable.tsx` | Searchable, filterable audit log of historical Kyverno admission webhook decisions with outcome pills. | Visual audit trail of permitted and rejected admission requests. |
| `frontend/src/pages/RuntimePolicy/components/KyvernoVivaCallout.tsx` | Academic viva defense callout contrasting Kyverno with OPA Gatekeeper and detailing admission webhook flow. | Provides theoretical rationale for runtime policy-as-code defense. |
| `frontend/src/pages/RuntimePolicy/__tests__/RuntimePolicyPage.test.tsx` | 6 automated Vitest/RTL tests verifying loading, preset switching, toggle evaluation, YAML preview, and log filtering. | Asserts runtime policy simulator fidelity and resilience with 100% pass rate. |
| `frontend/src/pages/Evidence/EvidencePage.tsx` | Master compliance evidence view uniting 4 audit KPIs, evidence registry table, payload inspector modal, and viva callout. | Central compliance and supply chain provenance registry for Run #42. |
| `frontend/src/pages/Evidence/components/EvidenceOverviewCards.tsx` | 4 KPI indicator cards for total artifacts, cryptographic integrity, SLSA Level 3 status, and WORM retention. | High-level compliance readiness summary. |
| `frontend/src/pages/Evidence/components/EvidenceTable.tsx` | Searchable, category-filtered data table listing official compliance audit artifacts with verification badges and actions. | Searchable audit evidence registry with inspect, copy hash, and download actions. |
| `frontend/src/pages/Evidence/components/ArtifactDetailModal.tsx` | Interactive modal inspector rendering full cryptographic metadata, SHA-256 copy, download trigger, and raw payload preview. | Detailed artifact inspection modal with formatted JSON/SARIF/log previews. |
| `frontend/src/pages/Evidence/components/SupplyChainVivaCallout.tsx` | Academic viva defense callout on SLSA Level 3 supply chain security, Cosign KMS non-repudiation, and WORM compliance. | Theoretical defense context for cryptographic supply chain integrity. |
| `frontend/src/pages/Evidence/content/artifactPayloads.ts` | Formatted mock payload fixtures for Cosign signatures, Trivy SARIF, Checkov IaC, ZAP DAST, Kyverno logs, Gitleaks, and SonarCloud. | Powers realistic raw artifact preview in the inspection modal. |
| `frontend/src/pages/Evidence/__tests__/EvidencePage.test.tsx` | 6 automated Vitest/RTL tests verifying loading, KPI indicators, search, category filtering, inspector modal, and error recovery. | Asserts compliance evidence view fidelity and resilience with 100% pass rate. |
| `frontend/public/favicon.svg` | Original SVG shield-gate favicon mark. | Browser tab icon adhering to GateRail visual branding. |
| `frontend/src/components/common/Logo.tsx` | GateRail brand logo component with shield-gate mark and subtitle. | Standardized brand identity component used across sidebar and headers. |
| `frontend/src/components/common/QuickLinkCard.tsx` | Quick navigation card with colored icon tile, bold title, and subtitle. | Provides rapid navigation from Overview to detailed analysis views. |
| `frontend/src/components/common/ChartCard.tsx` | Standard 16px radius surface container with header, "View details" link, and takeaway caption. | Encapsulates analytical charts and summary tables with consistent styling. |
| `frontend/src/components/charts/RemediationDonutRings.tsx` | SVG circular donut progress rings showing percentage fixed per tool. | Visualizes remediation progress across Trivy, Gitleaks, Checkov, ZAP, and Kyverno. |
| `frontend/src/components/charts/PipelineDurationChart.tsx` | Recharts responsive smooth area chart of pipeline durations (#38–#42). | Visualizes run time progression and gate overhead across pipeline runs. |
| `frontend/src/components/common/LatestRunsCard.tsx` | Summary table displaying latest pipeline runs (#42 down to #38). | Highlights recent CI/CD pipeline outcomes, durations, and gate decisions. |
| `frontend/src/test/setup.ts` | Vitest test initialization extending jest-dom and polyfilling window.matchMedia. | Prepares testing environment for DOM assertion execution. |

