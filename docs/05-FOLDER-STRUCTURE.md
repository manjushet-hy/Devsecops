# Repository Folder Structure & Inventory Audit

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** End-to-End Structure Audit & E2E Hardening  
> **Protocol:** [`13-DOCS-PROTOCOL.md`](13-DOCS-PROTOCOL.md)

This document defines GateRail's enforced naming conventions, directory layout, and complete tracked file-and-folder inventory, including items flagged for cleanup approval.

---

## 1. Enforced Naming Conventions

| Artifact Category | Required Naming Rule | Example in Repo | Compliance Status |
| :--- | :--- | :--- | :--- |
| **Folders / Directories** | `lowercase-kebab-case` (except Vitest `__tests__` convention) | `frontend/src/components/gate-rail/`, `frontend/src/pages/pipeline-runs/` | Enforced (`mission-control` & PascalCase page dirs fixed) |
| **React Components** | `PascalCase.tsx` | `GateRail.tsx`, `PolicySimulator.tsx` | Compliant |
| **React Custom Hooks** | `useX.ts` | `useAsync.ts` | Compliant |
| **TypeScript Utils & Services** | `camelCase.ts` | `pipelineTime.ts`, `policyEvaluator.ts`, `mockData.ts` | Compliant |
| **Python Modules & Scripts** | `snake_case.py` | `sample_data.py`, `stage_analysis.py`, `verify_docs.py` | Compliant |
| **Unit & E2E Tests** | `*.test.ts`, `*.test.tsx`, `*.spec.ts`, `test_*.py` | `GateRail.test.tsx`, `app.spec.ts`, `test_contract_drift.py` | Compliant |
| **Documentation Files** | `NN-UPPER-KEBAB.md` | `00-INDEX.md`, `13-DOCS-PROTOCOL.md` | Flagged: `docs/design/DESIGN_BRIEF_v2.md` (needs approval to rename) |

---

## 2. Top-Level Directory Tree

```text
DevSecops/
├── .gitignore                              # Ignores secrets, venvs, NVD binary data, dist, *.zip, test-results/
├── AGENTS.md                               # Root AI agent entrypoint pointing to docs/01-AGENT-INSTRUCTIONS.md
├── README.md                               # Clean-room quickstart, commands, and architecture overview
├── files.zip                               # [STRAY ARCHIVE - UNTRACKED] Needs approval to delete
├── backend/                                # FastAPI REST API + local NIST NVD SQLite engine
│   ├── .env.example                        # Safe template for ALLOWED_ORIGINS and NVD_DATA_DIR
│   ├── requirements.txt                    # Core FastAPI, Pydantic, httpx, pytest dependencies
│   ├── requirements-dev.txt                # Dev audit dependencies (-r requirements.txt, pip-audit)
│   ├── app/
│   │   ├── __init__.py                     # Package marker
│   │   ├── config.py                       # Pydantic settings & CORS allowed origins
│   │   ├── main.py                         # FastAPI app initialization, CORS middleware, router registration
│   │   ├── data/
│   │   │   ├── __init__.py                 # Data module marker
│   │   │   └── sample_data.py              # Ground-truth pipeline runs (#38-#42), findings, stages, evidence
│   │   ├── models/
│   │   │   ├── __init__.py                 # Models module marker
│   │   │   └── schemas.py                  # Pydantic response models matching TypeScript interfaces
│   │   ├── nvd/
│   │   │   ├── __init__.py                 # NVD subpackage exports
│   │   │   ├── __main__.py                 # CLI (`python -m app.nvd load|lookup|stats`)
│   │   │   ├── loader.py                   # Streaming .json.xz parser & CVSS hierarchy extractor
│   │   │   ├── repository.py               # Read-only parameterized SQLite queries
│   │   │   └── schemas.py                  # Pydantic models for CVE intelligence responses
│   │   └── routers/
│   │       ├── __init__.py                 # Routers package marker
│   │       ├── cves.py                     # GET /api/cves/{cve_id}
│   │       ├── evidence.py                 # GET /api/evidence
│   │       ├── findings.py                 # GET /api/findings
│   │       ├── health.py                   # GET /api/health
│   │       ├── policy.py                   # GET /api/policy-decisions
│   │       ├── runs.py                     # GET /api/runs and /api/runs/{run_id}
│   │       ├── stage_analysis.py           # GET /api/stage-analysis
│   │       └── summary.py                  # GET /api/summary
│   └── tests/
│       ├── __init__.py                     # Test package marker
│       ├── conftest.py                     # Shared FastAPI TestClient & NVD SQLite fixture
│       ├── test_api.py                     # 15 API, CORS, and hostile-input endpoint tests
│       ├── test_contract_drift.py          # 5 backend/frontend contract drift parity checks
│       └── test_nvd.py                     # 41 NVD loader, repository, CLI, and endpoint tests
├── docs/                                   # Single-purpose indexed project documentation
│   ├── 00-INDEX.md                         # Master documentation index & trigger matrix
│   ├── 01-AGENT-INSTRUCTIONS.md            # Governance rules, scope guard, and code standards
│   ├── 02-PROJECT-BRIEF.md                 # Project scope, security toolchain, and target baseline
│   ├── 03-SYSTEM-ARCHITECTURE.md           # System diagrams and REST contract overview
│   ├── 04-DESIGN-SYSTEM.md                 # Color tokens, typography, and WCAG AA requirements
│   ├── 05-FOLDER-STRUCTURE.md              # This file: conventions, directory tree, and full audit inventory
│   ├── 06-CODE-EXPLANATION.md              # Component-level explanations and viva defense Q&A
│   ├── 07-DEVELOPMENT-LOG.md               # Append-only engineering decision & change log
│   ├── 08-DEPENDENCIES.md                  # Package justifications and raw npm/pip audit records
│   ├── 09-MOCK-DATA-REGISTER.md            # Sample metric inventory and consumer traceability
│   ├── 10-TEST-CASES-AND-RESULTS.md        # Master test register (Vitest, Pytest, Drift, Playwright, Axe)
│   ├── 13-DOCS-PROTOCOL.md                 # Permanent documentation governance protocol (renamed from DOCS_PROTOCOL.md)
│   ├── design/
│   │   └── DESIGN_BRIEF_v2.md              # [NON-CONFORMING NAME] Needs approval to rename to NN-UPPER-KEBAB.md
│   ├── review/                             # Historical milestone review snapshots (B1-B2, M3-M7)
│   │   ├── B1-review.md
│   │   ├── B2-review.md
│   │   ├── M3-review.md
│   │   ├── M4-review.md
│   │   ├── M5-review.md
│   │   ├── M6-review.md
│   │   └── M7-review.md
│   └── screenshots/
│       └── .gitkeep                        # Historical placeholder (Playwright saves screenshots to test-results/screenshots/)
├── frontend/                               # React 19 + TypeScript + Vite + Tailwind CSS v4 dashboard
│   ├── .env.example                        # Safe VITE_USE_MOCK_DATA & VITE_API_BASE_URL template
│   ├── .prettierrc                         # Formatting rules
│   ├── eslint.config.js                    # Flat ESLint (TS, React Hooks, jsx-a11y)
│   ├── index.html                          # SPA shell HTML entrypoint
│   ├── package.json                        # Frontend scripts & dependencies
│   ├── package-lock.json                   # Deterministic npm dependency lockfile
│   ├── playwright.config.ts                # Cross-platform Windows/POSIX Playwright config (port 18000 / 15173)
│   ├── tsconfig.json                       # Solution TS project references
│   ├── tsconfig.app.json                   # Application TypeScript configuration
│   ├── tsconfig.node.json                  # Vite & Playwright TypeScript configuration
│   ├── vite.config.ts                      # Vite + Tailwind v4 + Vitest configuration
│   ├── e2e/                                # Playwright Chromium end-to-end, axe, & screenshot suites
│   │   ├── accessibility.spec.ts           # 42-scan WCAG audit (7 pages x 2 themes x 3 widths)
│   │   ├── app.spec.ts                     # Functional E2E tests (mock & live FastAPI modes)
│   │   └── screenshots.spec.ts             # Generates 21 light/dark/mobile PNGs into test-results/screenshots/
│   ├── public/
│   │   └── favicon.svg                     # Brand GateRail shield SVG icon
│   └── src/
│       ├── App.tsx                         # Router & ThemeProvider entrypoint (7 routes)
│       ├── index.css                       # Tailwind v4 `@theme` & `@custom-variant dark` tokens
│       ├── main.tsx                        # React 19 root mount
│       ├── vite-env.d.ts                   # Vite `ImportMetaEnv` client types
│       ├── components/
│       │   ├── charts/
│       │   │   ├── PipelineDurationChart.tsx
│       │   │   ├── RemediationDonutRings.tsx
│       │   │   └── __tests__/PipelineDurationChart.test.tsx
│       │   ├── common/
│       │   │   ├── Button.tsx, Card.tsx, ChartCard.tsx, EmptyState.tsx, ErrorState.tsx,
│       │   │   │   KpiCard.tsx, LatestRunsCard.tsx, LessonsTable.tsx, Logo.tsx,
│       │   │   │   QuickLinkCard.tsx, SampleDataBadge.tsx, SeverityBadge.tsx,
│       │   │   │   SkeletonLoader.tsx, StatusBadge.tsx
│       │   │   ├── PlaceholderEmptyState.tsx       # [ORPHAN] Unused after M7; needs approval to delete
│       │   │   └── __tests__/                      # 6 common component test suites
│       │   ├── gate-rail/                          # Renamed from mission-control/
│       │   │   ├── BeforeAfterScrubber.tsx
│       │   │   ├── GateRail.tsx
│       │   │   └── __tests__/ (BeforeAfterScrubber.test.tsx, GateRail.test.tsx)
│       │   └── layout/
│       │       ├── AppShell.tsx, CommandPalette.tsx, NavItem.tsx, PageHeader.tsx, Sidebar.tsx, Topbar.tsx
│       │       └── __tests__/CommandPalette.test.tsx
│       ├── content/
│       │   └── lessons.ts                  # Qualitative viva lessons metadata
│       ├── context/
│       │   └── ThemeContext.tsx            # Dark/light state + `<html>.dark` toggle + storage persistence
│       ├── data/
│       │   └── gateRailData.ts             # [ORPHAN DUPLICATE] Renamed from missionControlData.ts; decoupled & unused
│       ├── hooks/
│       │   ├── useAsync.ts                 # Loading / error / retry hook + `?simulate=` support
│       │   └── __tests__/useAsync.test.ts
│       ├── pages/                          # Enforced lowercase-kebab-case folders
│       │   ├── overview/                   # OverviewPage.tsx + __tests__/
│       │   ├── pipeline-runs/              # PipelineRunsPage.tsx, types.ts, components/, content/, __tests__/
│       │   ├── findings/                   # FindingsPage.tsx, components/, __tests__/
│       │   ├── fix-checklist/              # FixChecklistPage.tsx + __tests__/
│       │   ├── stage-analysis/             # StageAnalysisPage.tsx, components/, __tests__/
│       │   ├── runtime-policy/             # RuntimePolicyPage.tsx, components/, __tests__/
│       │   └── evidence/                   # EvidencePage.tsx, components/, content/, __tests__/
│       ├── services/                       # API transport & per-resource endpoints (+ mockData.ts)
│       │   └── __tests__/api.test.ts
│       ├── test/
│       │   └── setup.ts                    # Vitest JSDOM setup & matchMedia polyfill
│       ├── types/
│       │   ├── gateRail.ts                 # GateRail stage & node visual types (renamed from missionControl.ts)
│       │   ├── index.ts                    # Barrel re-export of domain models & GateRail types
│       │   └── models.ts                   # Canonical API contracts matching backend Pydantic schemas
│       └── utils/                          # camelCase pure utilities + __tests__/
│           ├── contrast.ts, pipelineTime.ts, policyEvaluator.ts, storage.ts
│           └── __tests__/ (contrast.test.ts, pipelineTime.test.ts, policyEvaluator.test.ts)
└── scripts/
    └── verify_docs.py                      # Automated relative-link, 00-INDEX.md, and placeholder check
```

---

## 3. Tracked Folder Inventory

| Folder Path | Purpose | Owner Area | Reference Status |
| :--- | :--- | :--- | :--- |
| `.` | Repository root containing ignore rules, onboarding README, and AI entrypoint | Config | Active root |
| `backend/` | FastAPI REST service and Python requirements manifests | Backend | Active root |
| `backend/app/` | Main FastAPI application package | Backend | Imported by Uvicorn & pytest |
| `backend/app/data/` | Static ground-truth sample metrics dataset matching frontend mocks | Backend | Imported by routers & contract drift tests |
| `backend/app/models/` | Pydantic validation models for API responses | Backend | Imported by routers & `main.py` |
| `backend/app/nvd/` | Offline NIST NVD `.json.xz` loader, SQLite repository, and CLI | Backend | Imported by `routers/cves.py` & `test_nvd.py` |
| `backend/app/routers/` | Modular FastAPI route handlers (8 routers, 14 total routes) | Backend | Registered in `backend/app/main.py` |
| `backend/tests/` | Pytest API, NVD, and contract-drift automated verification suites | Backend | Executed by `pytest backend/tests` |
| `docs/` | Numbered documentation suite (`00`–`10`, `13`) | Docs | Indexed in `docs/00-INDEX.md` |
| `docs/design/` | UI design brief specification folder | Docs | Referenced in `docs/00-INDEX.md` |
| `docs/review/` | Historical milestone review reports (`B1`–`B2`, `M3`–`M7`) | Docs | Referenced in `docs/00-INDEX.md` |
| `docs/screenshots/` | Placeholder directory for manual documentation assets | Docs | **Orphaned empty folder** (screenshots saved to `test-results/screenshots/`) |
| `frontend/` | React 19 + TypeScript + Vite SPA root | Frontend | Active root |
| `frontend/e2e/` | Playwright functional, accessibility, and screenshot tests | Frontend | Executed via `npx playwright test` |
| `frontend/public/` | Static assets copied verbatim to `dist/` | Frontend | Referenced by `frontend/index.html` |
| `frontend/src/` | Frontend TypeScript & React application source tree | Frontend | Bundled by Vite & tested by Vitest |
| `frontend/src/components/` | Shared reusable UI components grouped by role | Frontend | Imported across pages |
| `frontend/src/components/charts/` | Recharts duration chart & SVG remediation rings | Frontend | Imported by `overview` and `pipeline-runs` |
| `frontend/src/components/charts/__tests__/` | Unit tests for chart components | Frontend | Executed by Vitest |
| `frontend/src/components/common/` | Reusable badges, KPI cards, error/empty/skeleton states | Frontend | Imported across all 7 pages |
| `frontend/src/components/common/__tests__/` | Unit tests for shared UI primitives | Frontend | Executed by Vitest |
| `frontend/src/components/gate-rail/` | Signature GateRail & BeforeAfterScrubber components *(renamed from `mission-control/`)* | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/components/gate-rail/__tests__/` | Unit tests for signature interactions | Frontend | Executed by Vitest |
| `frontend/src/components/layout/` | Shell, Sidebar, Topbar, CommandPalette, PageHeader | Frontend | Imported by `App.tsx` and all pages |
| `frontend/src/components/layout/__tests__/` | Unit tests for command palette dialog | Frontend | Executed by Vitest |
| `frontend/src/content/` | Qualitative lessons commentary | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/context/` | Global React theme provider | Frontend | Imported by `App.tsx` & `Topbar.tsx` |
| `frontend/src/data/` | Legacy static data module | Frontend | **Contains only unused duplicate `gateRailData.ts`** |
| `frontend/src/hooks/` | Shared React hooks (`useAsync.ts`) | Frontend | Imported by all data-driven pages |
| `frontend/src/hooks/__tests__/` | Unit tests for `useAsync` | Frontend | Executed by Vitest |
| `frontend/src/pages/` | Feature page views in `lowercase-kebab-case` | Frontend | Lazy/directly routed in `App.tsx` |
| `frontend/src/pages/overview/` | Overview Center view (`/`) and tests | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/pipeline-runs/` | Pipeline Runs view (`/runs`), child components, advice, types, and tests | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/findings/` | Findings Catalog view (`/findings`), NVD modal, cards, and tests | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/fix-checklist/` | Prioritized Fix Checklist view (`/checklist`) and tests | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/stage-analysis/` | Stage Deep-Dive view (`/stages`), components, and tests | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/runtime-policy/` | Kyverno Simulator & Admission Log view (`/policy`), components, and tests | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/evidence/` | Compliance Evidence Registry (`/evidence`), inspector modal, payloads, and tests | Frontend | Routed in `App.tsx` |
| `frontend/src/services/` | API client (`api.ts`), service modules, and contract mock repository | Frontend | Imported by pages and hooks |
| `frontend/src/services/__tests__/` | Service & API mode switching tests | Frontend | Executed by Vitest |
| `frontend/src/test/` | Vitest DOM test environment initializer | Frontend | Loaded by `frontend/vite.config.ts` |
| `frontend/src/types/` | TypeScript domain models (`models.ts`, `gateRail.ts`) | Frontend | Imported across components & services |
| `frontend/src/utils/` | Pure TypeScript domain helpers (timing, contrast, Kyverno rules, storage) | Frontend | Imported by components, pages, & tests |
| `frontend/src/utils/__tests__/` | Pure utility test suites | Frontend | Executed by Vitest |
| `scripts/` | Repository maintenance & doc integrity scripts | Config | Invoked manually or via CI |

---

## 4. Complete Tracked File Inventory (169 Files)

### 4.1 Root, Config & Maintenance Scripts

| Path | Purpose | Owner Area | Reference Status |
| :--- | :--- | :--- | :--- |
| `.gitignore` | Prevents committing `.env`, local NVD DBs, `node_modules`, `.venv`, `dist`, `*.zip`, and `test-results/` | Config | Git root ignore rules |
| `AGENTS.md` | Project AI agent rules pointing directly to `docs/01-AGENT-INSTRUCTIONS.md` | Docs | Root AI agent entrypoint |
| `README.md` | Windows PowerShell setup guide, verification commands, and feature summary | Docs | Project entrypoint |
| `scripts/verify_docs.py` | Verifies relative markdown links, `docs/00-INDEX.md` coverage, and absence of placeholders | Config | Standalone verification script |

### 4.2 Backend Files (`backend/`)

| Path | Purpose | Owner Area | Reference Status |
| :--- | :--- | :--- | :--- |
| `backend/.env.example` | Safe environment template for `ALLOWED_ORIGINS` and `NVD_DATA_DIR` | Config | Referenced in `README.md` & `docs/05-FOLDER-STRUCTURE.md` |
| `backend/requirements.txt` | Pinned FastAPI, Pydantic, httpx, pytest, and pytest-cov dependencies | Config | Referenced by `backend/requirements-dev.txt` & `README.md` |
| `backend/requirements-dev.txt` | Dev audit dependencies (`-r requirements.txt` + `pip-audit==2.9.0`) | Config | Referenced in `docs/08-DEPENDENCIES.md` & `README.md` |
| `backend/app/__init__.py` | Backend application Python package marker | Backend | Implicit Python package import |
| `backend/app/config.py` | Pydantic `Settings` class parsing `ALLOWED_ORIGINS` and `NVD_DATA_DIR` | Backend | Imported by `main.py` & `routers/cves.py` |
| `backend/app/main.py` | FastAPI app setup, CORS middleware, and 8 router mounts | Backend | Imported by `uvicorn`, `conftest.py`, `test_api.py` |
| `backend/app/data/__init__.py` | Data subpackage marker | Backend | Package import |
| `backend/app/data/sample_data.py` | Ground-truth static metrics, runs #38–#42, findings, policies, evidence, stage analyses | Backend | Imported by routers & `test_contract_drift.py` |
| `backend/app/models/__init__.py` | Pydantic schema exports (`MetricSummary`, `Run`, `Finding`, etc.) | Backend | Imported by routers & `main.py` |
| `backend/app/models/schemas.py` | Pydantic models matching frontend `models.ts` contracts 1:1 | Backend | Imported by `models/__init__.py` & `routers/*` |
| `backend/app/nvd/__init__.py` | NVD module public exports | Backend | Package import |
| `backend/app/nvd/__main__.py` | CLI entrypoint (`python -m app.nvd load|lookup|stats`) | Backend | Invoked as CLI module & tested in `test_nvd.py` |
| `backend/app/nvd/loader.py` | NVD `.json.xz` streaming parser, CVSS hierarchy selector, CISA KEV extractor | Backend | Imported by `nvd/__main__.py` & `test_nvd.py` |
| `backend/app/nvd/repository.py` | Read-only SQLite CVE lookup repository using parameterized queries | Backend | Imported by `routers/cves.py`, `nvd/loader.py`, `nvd/__main__.py` |
| `backend/app/nvd/schemas.py` | Pydantic response schemas (`CveDetail`, `CvssMetric`, `NvdStats`) | Backend | Imported by `routers/cves.py`, `nvd/repository.py` |
| `backend/app/routers/__init__.py` | Routers package marker | Backend | Package import |
| `backend/app/routers/cves.py` | `GET /api/cves/{cve_id}` with regex validation (422) and local SQLite lookup (404/200) | Backend | Registered in `backend/app/main.py` |
| `backend/app/routers/evidence.py` | `GET /api/evidence` endpoint | Backend | Registered in `backend/app/main.py` |
| `backend/app/routers/findings.py` | `GET /api/findings` endpoint | Backend | Registered in `backend/app/main.py` |
| `backend/app/routers/health.py` | `GET /api/health` endpoint | Backend | Registered in `backend/app/main.py` |
| `backend/app/routers/policy.py` | `GET /api/policy-decisions` endpoint | Backend | Registered in `backend/app/main.py` |
| `backend/app/routers/runs.py` | `GET /api/runs` & `GET /api/runs/{run_id}` (with 404 detail) | Backend | Registered in `backend/app/main.py` |
| `backend/app/routers/stage_analysis.py` | `GET /api/stage-analysis` endpoint | Backend | Registered in `backend/app/main.py` |
| `backend/app/routers/summary.py` | `GET /api/summary` endpoint | Backend | Registered in `backend/app/main.py` |
| `backend/tests/__init__.py` | Backend tests package marker | Backend | Package import |
| `backend/tests/conftest.py` | Shared pytest fixtures (`client`, sample SQLite DB fixture) | Backend | Used by pytest across `backend/tests/*` |
| `backend/tests/test_api.py` | 15 API endpoint, CORS (GET + OPTIONS), and hostile/malformed input tests | Backend | Run by pytest |
| `backend/tests/test_contract_drift.py` | 5 automated checks comparing `sample_data.py` verbatim against `frontend/src/services/mockData.ts` | Backend | Run by pytest |
| `backend/tests/test_nvd.py` | 41 unit/integration tests for NVD loader, parser, CLI, repository, and `/api/cves/{id}` | Backend | Run by pytest |

### 4.3 Documentation Files (`docs/`)

| Path | Purpose | Owner Area | Reference Status |
| :--- | :--- | :--- | :--- |
| `docs/00-INDEX.md` | Master table of contents and update triggers | Docs | Linked from `README.md` |
| `docs/01-AGENT-INSTRUCTIONS.md` | Scope guard, code standards, security hygiene, review pack format | Docs | Referenced by `AGENTS.md` |
| `docs/02-PROJECT-BRIEF.md` | Academic problem statement, 6 pipeline gates, and target numbers | Docs | Listed in `docs/00-INDEX.md` |
| `docs/03-SYSTEM-ARCHITECTURE.md` | Mermaid system & pipeline diagrams and REST architecture | Docs | Listed in `docs/00-INDEX.md` |
| `docs/04-DESIGN-SYSTEM.md` | Colors, typography, contrast math, and layout tokens | Docs | Listed in `docs/00-INDEX.md` |
| `docs/05-FOLDER-STRUCTURE.md` | Naming conventions, directory tree, and full repository audit inventory | Docs | Listed in `docs/00-INDEX.md` |
| `docs/06-CODE-EXPLANATION.md` | Plain-English component guides and academic viva Q&A | Docs | Listed in `docs/00-INDEX.md` |
| `docs/07-DEVELOPMENT-LOG.md` | Append-only chronological changelog (`DL-001` through `DL-026`) | Docs | Listed in `docs/00-INDEX.md` |
| `docs/08-DEPENDENCIES.md` | Dependency rationales and verbatim `npm audit` / `pip-audit` records | Docs | Listed in `docs/00-INDEX.md` |
| `docs/09-MOCK-DATA-REGISTER.md` | Canonical register of sample metrics and frontend/backend consumers | Docs | Listed in `docs/00-INDEX.md` |
| `docs/10-TEST-CASES-AND-RESULTS.md` | Test specifications, coverage breakdowns, E2E/axe/sensitivity results | Docs | Listed in `docs/00-INDEX.md` |
| `docs/13-DOCS-PROTOCOL.md` | Single-purpose documentation protocol & update matrix *(renamed from `DOCS_PROTOCOL.md`)* | Docs | Listed in `docs/00-INDEX.md` & referenced across docs |
| `docs/design/DESIGN_BRIEF_v2.md` | Early GateRail visual/UI design brief specification | Docs | Listed in `docs/00-INDEX.md`; **non-conforming filename** |
| `docs/review/B1-review.md` | Milestone B1 backend review pack | Docs | Listed in `docs/00-INDEX.md` |
| `docs/review/B2-review.md` | Milestone B2 NVD integration review pack | Docs | Listed in `docs/00-INDEX.md` |
| `docs/review/M3-review.md` | Milestone M3 Pipeline Runs review pack | Docs | Listed in `docs/00-INDEX.md` |
| `docs/review/M4-review.md` | Milestone M4 Findings & Checklist review pack | Docs | Listed in `docs/00-INDEX.md` |
| `docs/review/M5-review.md` | Milestone M5 Stage Analysis review pack | Docs | Listed in `docs/00-INDEX.md` |
| `docs/review/M6-review.md` | Milestone M6 Runtime Policy Simulator review pack | Docs | Listed in `docs/00-INDEX.md` |
| `docs/review/M7-review.md` | Milestone M7 Evidence Registry review pack | Docs | Listed in `docs/00-INDEX.md` |
| `docs/screenshots/.gitkeep` | Empty folder keep file from M0 | Docs | **Unused placeholder** (live PNGs stored in `test-results/screenshots/`) |

### 4.4 Frontend Configuration, E2E & Core Files (`frontend/`)

| Path | Purpose | Owner Area | Reference Status |
| :--- | :--- | :--- | :--- |
| `frontend/.env.example` | Safe client config template (`VITE_USE_MOCK_DATA`, `VITE_API_BASE_URL`) | Config | Referenced in `README.md` |
| `frontend/.prettierrc` | Prettier style configuration | Config | Used by `npm run format` |
| `frontend/eslint.config.js` | ESLint 9 flat config (TS, React Hooks, `jsx-a11y`, ignores `dist`/`test-results`) | Config | Used by `npm run lint` |
| `frontend/index.html` | HTML document shell loading `/src/main.tsx` and `/favicon.svg` | Frontend | Build entrypoint |
| `frontend/package-lock.json` | Deterministic npm dependency tree lockfile | Config | Used by `npm ci` / `npm install` |
| `frontend/package.json` | Package manifest, scripts, runtime & dev dependencies | Config | Workspace manifest |
| `frontend/playwright.config.ts` | Cross-platform Playwright config running Uvicorn (`18000`) & Vite (`15173`) | Frontend | Used by `npx playwright test` |
| `frontend/public/favicon.svg` | Vector shield-gate favicon mark | Frontend | Linked in `frontend/index.html` |
| `frontend/tsconfig.app.json` | Strict TypeScript compiler options for `src/` | Config | Referenced by `frontend/tsconfig.json` |
| `frontend/tsconfig.json` | Solution TypeScript project configuration | Config | Used by `tsc` & IDE |
| `frontend/tsconfig.node.json` | TypeScript config for `vite.config.ts` and `playwright.config.ts` | Config | Referenced by `frontend/tsconfig.json` |
| `frontend/vite.config.ts` | Vite + Tailwind v4 + Vitest config (excludes `e2e/**` from Vitest) | Config | Used by `vite` and `vitest` |
| `frontend/e2e/accessibility.spec.ts` | Axe-core scan across all 7 routes × 2 themes × 3 widths (42 scans) | Frontend | Executed by Playwright |
| `frontend/e2e/app.spec.ts` | End-to-end browser verification in mock and real backend modes | Frontend | Executed by Playwright |
| `frontend/e2e/screenshots.spec.ts` | Generates 21 light/dark/mobile PNGs into `test-results/screenshots/` | Frontend | Executed by Playwright |
| `frontend/src/App.tsx` | Root Router & `ThemeProvider` wiring all 7 routes | Frontend | Imported by `main.tsx` |
| `frontend/src/index.css` | Tailwind CSS v4 import, self-hosted fonts, `@custom-variant dark`, and CSS tokens | Frontend | Imported by `main.tsx` |
| `frontend/src/main.tsx` | React 19 root mount | Frontend | Loaded by `frontend/index.html` |
| `frontend/src/test/setup.ts` | Vitest JSDOM setup, `@testing-library/jest-dom`, `matchMedia` polyfill | Frontend | Referenced by `vite.config.ts` |
| `frontend/src/vite-env.d.ts` | Vite `ImportMetaEnv` TypeScript declarations | Frontend | Ambient types for `import.meta.env` |

### 4.5 Frontend Components, Hooks, Services, Content & Utilities (`frontend/src/`)

| Path | Purpose | Owner Area | Reference Status |
| :--- | :--- | :--- | :--- |
| `frontend/src/components/charts/PipelineDurationChart.tsx` | Recharts area chart comparing run durations (#38–#42) with filter toggles | Frontend | Imported by `PipelineRunsPage.tsx` |
| `frontend/src/components/charts/RemediationDonutRings.tsx` | Multi-ring SVG remediation progress per security scanner | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/components/charts/__tests__/PipelineDurationChart.test.tsx` | 3 unit tests for duration chart & SR table | Frontend | Executed by Vitest |
| `frontend/src/components/common/Button.tsx` | Accessible button primitive with variants | Frontend | Imported by UI components & pages |
| `frontend/src/components/common/Card.tsx` | Standard surface card wrapper | Frontend | Imported by pages |
| `frontend/src/components/common/ChartCard.tsx` | Chart container card with link & caption | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/components/common/EmptyState.tsx` | Designed zero-results state with reset CTA | Frontend | Imported by filtered tables/pages |
| `frontend/src/components/common/ErrorState.tsx` | Resilient error alert with Retry clearing `?simulate=error` | Frontend | Imported by all data pages |
| `frontend/src/components/common/KpiCard.tsx` | Metric KPI tile with count-up and gradient theme | Frontend | Imported by `OverviewPage.tsx` & pages |
| `frontend/src/components/common/LatestRunsCard.tsx` | Overview recent runs summary table with `/runs` links | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/components/common/LessonsTable.tsx` | Qualitative engineering lessons table & viva notes | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/components/common/Logo.tsx` | GateRail SVG shield-gate brand mark | Frontend | Imported by `Sidebar.tsx` |
| `frontend/src/components/common/PlaceholderEmptyState.tsx` | Designed placeholder screen for unbuilt M3–M7 pages | Frontend | **ORPHAN:** 0 imports (replaced by real M3–M7 pages; **needs approval to delete**) |
| `frontend/src/components/common/QuickLinkCard.tsx` | Overview quick navigation card tiles | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/components/common/SampleDataBadge.tsx` | "Sample Data" disclosure badge with tooltip | Frontend | Imported by `Topbar.tsx` & `PageHeader.tsx` |
| `frontend/src/components/common/SeverityBadge.tsx` | Accessible Critical/High/Medium/Low icon + text badges | Frontend | Imported by `FindingCard.tsx` & tables |
| `frontend/src/components/common/SkeletonLoader.tsx` | Accessible shimmer loading skeletons (`role="status"`) | Frontend | Imported by all 7 data pages |
| `frontend/src/components/common/StatusBadge.tsx` | Passed / Failed / Running / Skipped pipeline badges | Frontend | Imported by run tables & cards |
| `frontend/src/components/common/__tests__/EmptyState.test.tsx` | 2 unit tests for empty state | Frontend | Executed by Vitest |
| `frontend/src/components/common/__tests__/ErrorState.test.tsx` | 2 unit tests for error alert & retry callback | Frontend | Executed by Vitest |
| `frontend/src/components/common/__tests__/KpiCard.test.tsx` | 1 unit test for KPI card metrics | Frontend | Executed by Vitest |
| `frontend/src/components/common/__tests__/SampleDataBadge.test.tsx` | 1 unit test for SampleDataBadge | Frontend | Executed by Vitest |
| `frontend/src/components/common/__tests__/SeverityBadge.test.tsx` | 4 unit tests for severity variants | Frontend | Executed by Vitest |
| `frontend/src/components/common/__tests__/SkeletonLoader.test.tsx` | 2 unit tests for skeleton ARIA attributes | Frontend | Executed by Vitest |
| `frontend/src/components/gate-rail/BeforeAfterScrubber.tsx` | Interactive 0–100% vulnerability remediation slider *(folder renamed from `mission-control/`)* | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/components/gate-rail/GateRail.tsx` | Interactive 6-stage pipeline packet replay visualization | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/components/gate-rail/__tests__/BeforeAfterScrubber.test.tsx` | 4 unit tests for scrubber interpolation & `+6m 33s` pill | Frontend | Executed by Vitest |
| `frontend/src/components/gate-rail/__tests__/GateRail.test.tsx` | 5 unit tests for #42 pass & #41 Trivy halt replay | Frontend | Executed by Vitest |
| `frontend/src/components/layout/AppShell.tsx` | Responsive layout wrapper unifying Sidebar, Topbar, Outlet, Ctrl+K | Frontend | Imported by `App.tsx` |
| `frontend/src/components/layout/CommandPalette.tsx` | Accessible `Ctrl+K` navigation dialog restoring focus on `Escape` | Frontend | Imported by `AppShell.tsx` |
| `frontend/src/components/layout/NavItem.tsx` | Accessible sidebar link with active styling | Frontend | Imported by `Sidebar.tsx` |
| `frontend/src/components/layout/PageHeader.tsx` | Standardized breadcrumb (`GateRail > Section > Page`), H1, and subtitle | Frontend | Imported by all 7 pages |
| `frontend/src/components/layout/Sidebar.tsx` | Collapsible navigation sidebar persisting state via `safeStorage` | Frontend | Imported by `AppShell.tsx` |
| `frontend/src/components/layout/Topbar.tsx` | Top utility bar (search trigger, theme toggle, notifications bell, profile menu) | Frontend | Imported by `AppShell.tsx` |
| `frontend/src/components/layout/__tests__/CommandPalette.test.tsx` | 1 unit test for palette search & navigation | Frontend | Executed by Vitest |
| `frontend/src/content/lessons.ts` | 6 qualitative takeaways & viva notes | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/context/ThemeContext.tsx` | Dark/light theme state + `documentElement.classList` toggle | Frontend | Imported by `App.tsx` & `Topbar.tsx` |
| `frontend/src/data/gateRailData.ts` | Legacy static GateRail dataset *(renamed from `missionControlData.ts`)* | Frontend | **DUPLICATE / ORPHAN:** 0 imports (superseded by `services/mockData.ts` & `utils/pipelineTime.ts`; **needs approval to delete**) |
| `frontend/src/hooks/useAsync.ts` | Standardized loading/data/error state hook honoring `?simulate=` | Frontend | Imported by all pages |
| `frontend/src/hooks/__tests__/useAsync.test.ts` | 2 unit tests for async resolution & errors | Frontend | Executed by Vitest |
| `frontend/src/services/api.ts` | HTTP fetch client (`mock` vs `real` mode, explicit `ApiError`, `?simulate=`) | Frontend | Imported by all services & tested |
| `frontend/src/services/cveService.ts` | Live `GET /api/cves/{id}` lookup client | Frontend | Imported by `CveDetailModal.tsx` |
| `frontend/src/services/evidenceService.ts` | Compliance evidence endpoint wrapper | Frontend | Imported by `EvidencePage.tsx` |
| `frontend/src/services/findingService.ts` | Security findings endpoint wrapper | Frontend | Imported by `FindingsPage.tsx` & `FixChecklistPage.tsx` |
| `frontend/src/services/index.ts` | Barrel export of service clients | Frontend | Imported by pages |
| `frontend/src/services/mockData.ts` | Contract-verified static mock dataset matching `backend/app/data/sample_data.py` | Frontend | Imported by all services, `OverviewPage`, `BeforeAfterScrubber`, & drift tests |
| `frontend/src/services/policyService.ts` | Kyverno policy decision log endpoint wrapper | Frontend | Imported by `RuntimePolicyPage.tsx` |
| `frontend/src/services/runService.ts` | Pipeline runs endpoint wrapper | Frontend | Imported by `PipelineRunsPage.tsx` & `Topbar.tsx` |
| `frontend/src/services/stageAnalysisService.ts` | Stage tool deep-dive endpoint wrapper | Frontend | Imported by `StageAnalysisPage.tsx` |
| `frontend/src/services/summaryService.ts` | Executive metrics summary endpoint wrapper | Frontend | Imported by `OverviewPage.tsx` |
| `frontend/src/services/__tests__/api.test.ts` | 8 unit tests for mock/real switching & error propagation | Frontend | Executed by Vitest |
| `frontend/src/types/gateRail.ts` | UI types for interactive GateRail simulation *(renamed from `missionControl.ts`)* | Frontend | Imported by `GateRail.tsx`, `BeforeAfterScrubber.tsx`, `types/index.ts` |
| `frontend/src/types/index.ts` | Barrel export of domain & UI types | Frontend | Imported across components |
| `frontend/src/types/models.ts` | Canonical TypeScript domain models synced with FastAPI Pydantic schemas | Frontend | Imported across services, pages, & components |
| `frontend/src/utils/contrast.ts` | WCAG 2.1 relative luminance & contrast ratio calculator | Frontend | Tested by `contrast.test.ts` |
| `frontend/src/utils/pipelineTime.ts` | Pure functions computing pipeline overhead (`+6m 33s`) and stage sums | Frontend | Imported by `GateRail`, `BeforeAfterScrubber`, `PipelineRunsPage` |
| `frontend/src/utils/policyEvaluator.ts` | Pure Kyverno 4-rule admission evaluator & Pod YAML generator | Frontend | Imported by `PolicySimulator.tsx` |
| `frontend/src/utils/storage.ts` | Crash-proof `safeStorage` wrapper with in-memory fallback | Frontend | Imported by `ThemeContext`, `Sidebar`, `FixChecklistPage` |
| `frontend/src/utils/__tests__/contrast.test.ts` | 31 automated contrast ratio assertions | Frontend | Executed by Vitest |
| `frontend/src/utils/__tests__/pipelineTime.test.ts` | 4 unit tests for duration & overhead math | Frontend | Executed by Vitest |
| `frontend/src/utils/__tests__/policyEvaluator.test.ts` | 8 unit tests for Kyverno rule combinations & YAML output | Frontend | Executed by Vitest |

### 4.6 Frontend Feature Pages (`frontend/src/pages/` — Enforced `lowercase-kebab-case`)

| Path | Purpose | Owner Area | Reference Status |
| :--- | :--- | :--- | :--- |
| `frontend/src/pages/overview/OverviewPage.tsx` | Overview Center (`/`) aggregating KPIs, GateRail, Before/After scrubber, rings, lessons | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/overview/__tests__/OverviewPage.test.tsx` | 3 tests for Overview loading, error retry, and lessons accordion | Frontend | Executed by Vitest |
| `frontend/src/pages/pipeline-runs/PipelineRunsPage.tsx` | Pipeline Runs audit (`/runs`) with KPIs, duration chart, and runs table | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/pipeline-runs/types.ts` | Local filter & selection types for Pipeline Runs view | Frontend | Imported by `PipelineRunsPage` & table |
| `frontend/src/pages/pipeline-runs/content/runRemediationAdvice.ts` | Actionable remediation guidance for failed runs #41, #40, #39 | Frontend | Imported by `RunStageDetails.tsx` |
| `frontend/src/pages/pipeline-runs/components/FailSecureCallout.tsx` | Viva callout explaining fail-secure gate sequence | Frontend | Imported by `PipelineRunsPage.tsx` |
| `frontend/src/pages/pipeline-runs/components/PipelineRunsTable.tsx` | Filterable runs table with keyboard-accessible row expansion | Frontend | Imported by `PipelineRunsPage.tsx` |
| `frontend/src/pages/pipeline-runs/components/RunStageDetails.tsx` | 6-stage breakdown showing passed/failed/aborted stages per run | Frontend | Imported by `PipelineRunsTable.tsx` |
| `frontend/src/pages/pipeline-runs/__tests__/PipelineRunsPage.test.tsx` | 5 tests for filtering, search, row expansion, and error recovery | Frontend | Executed by Vitest |
| `frontend/src/pages/findings/FindingsPage.tsx` | Security Findings Catalog (`/findings`) with search, tool/severity/status filters | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/findings/components/CveDetailModal.tsx` | Live NIST NVD CVE intelligence modal (`GET /api/cves/{id}`) | Frontend | Imported by `FindingsPage.tsx` |
| `frontend/src/pages/findings/components/FindingCard.tsx` | Security finding card displaying coordinates, risk impact, and fix guidance | Frontend | Imported by `FindingsPage.tsx` |
| `frontend/src/pages/findings/__tests__/FindingsPage.test.tsx` | 6 tests for multi-filter findings catalog & NVD modal | Frontend | Executed by Vitest |
| `frontend/src/pages/fix-checklist/FixChecklistPage.tsx` | Prioritized P0/P1/P2 remediation task list with persistent progress | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/fix-checklist/__tests__/FixChecklistPage.test.tsx` | 4 tests for priority grouping, checkbox toggles, filters, and retry | Frontend | Executed by Vitest |
| `frontend/src/pages/stage-analysis/StageAnalysisPage.tsx` | Deep-dive tool analysis view (`/stages`) supporting `?tool=` deep-links | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/stage-analysis/components/DeveloperPreventionCard.tsx` | Common mistakes, avoidance advice, and viva insight per tool | Frontend | Imported by `StageAnalysisPage.tsx` |
| `frontend/src/pages/stage-analysis/components/GateRuleCallout.tsx` | Automated exit criterion callout & deep-link to Findings | Frontend | Imported by `StageAnalysisPage.tsx` |
| `frontend/src/pages/stage-analysis/components/ToolComparisonVisual.tsx` | Before vs. after flaw reduction progress bar comparison | Frontend | Imported by `StageAnalysisPage.tsx` |
| `frontend/src/pages/stage-analysis/components/ToolMetricsOverview.tsx` | 4 quantitative metric cards per security tool | Frontend | Imported by `StageAnalysisPage.tsx` |
| `frontend/src/pages/stage-analysis/components/ToolTabNav.tsx` | Keyboard-navigable horizontal 7-tool tab bar | Frontend | Imported by `StageAnalysisPage.tsx` |
| `frontend/src/pages/stage-analysis/__tests__/StageAnalysisPage.test.tsx` | 5 tests for tabs, Checkov backlog, deep-linking, and retry | Frontend | Executed by Vitest |
| `frontend/src/pages/runtime-policy/RuntimePolicyPage.tsx` | Kyverno Runtime Policy Simulator & Audit view (`/policy`) | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/runtime-policy/components/AdmissionLogTable.tsx` | Searchable, filterable, sortable cluster admission webhook decision log | Frontend | Imported by `RuntimePolicyPage.tsx` |
| `frontend/src/pages/runtime-policy/components/KyvernoVivaCallout.tsx` | Viva callout contrasting Kyverno CRDs against OPA Rego | Frontend | Imported by `RuntimePolicyPage.tsx` |
| `frontend/src/pages/runtime-policy/components/PolicySimulator.tsx` | Interactive Kubernetes Pod securityContext tester + Pod YAML generator | Frontend | Imported by `RuntimePolicyPage.tsx` |
| `frontend/src/pages/runtime-policy/__tests__/RuntimePolicyPage.test.tsx` | 6 tests for attack presets, toggles, YAML preview, and log filters | Frontend | Executed by Vitest |
| `frontend/src/pages/evidence/EvidencePage.tsx` | Compliance Evidence & Audit Registry view (`/evidence`) | Frontend | Routed in `App.tsx` |
| `frontend/src/pages/evidence/content/artifactPayloads.ts` | Machine-readable payload examples (Cosign, SARIF, Checkov, ZAP, Kyverno) | Frontend | Imported by `ArtifactDetailModal.tsx` & `EvidenceTable.tsx` |
| `frontend/src/pages/evidence/components/ArtifactDetailModal.tsx` | Inspector modal for cryptographic signatures, hashes, and downloads | Frontend | Imported by `EvidencePage.tsx` |
| `frontend/src/pages/evidence/components/EvidenceOverviewCards.tsx` | 4 audit readiness KPI cards | Frontend | Imported by `EvidencePage.tsx` |
| `frontend/src/pages/evidence/components/EvidenceTable.tsx` | Searchable evidence registry with Inspect, Copy Hash, and Download | Frontend | Imported by `EvidencePage.tsx` |
| `frontend/src/pages/evidence/components/SupplyChainVivaCallout.tsx` | SLSA Level 3 & immutable WORM audit storage viva defense card | Frontend | Imported by `EvidencePage.tsx` |
| `frontend/src/pages/evidence/__tests__/EvidencePage.test.tsx` | 6 tests for evidence filtering, inspector modal, and retry | Frontend | Executed by Vitest |

---

## 5. Audit Findings & "Needs My Approval"

### 5.1 Completed Cleanups & Renames (No Code Behavior Risk)
- Renamed `docs/DOCS_PROTOCOL.md` → `docs/13-DOCS-PROTOCOL.md` and fixed all links across `docs/` and `README.md`.
- Renamed `frontend/src/components/mission-control/` → `frontend/src/components/gate-rail/`.
- Renamed `frontend/src/types/missionControl.ts` → `frontend/src/types/gateRail.ts`.
- Renamed `frontend/src/data/missionControlData.ts` → `frontend/src/data/gateRailData.ts`, and refactored `Topbar.tsx` and `BeforeAfterScrubber.tsx` to consume canonical `services/mockData.ts` + `utils/pipelineTime.ts`.
- Renamed all `frontend/src/pages/` directories from PascalCase to `lowercase-kebab-case` (`overview`, `pipeline-runs`, `findings`, `fix-checklist`, `stage-analysis`, `runtime-policy`, `evidence`).

### 5.2 Flagged Under "Needs My Approval" (Untouched Awaiting User Confirmation)
1. **Stray archive (`files.zip`)** at repository root (`d:\DevSecops\files.zip`, untracked/ignored by `*.zip`): appears to be an old leftover archive; recommend deletion.
2. **Orphaned component (`frontend/src/components/common/PlaceholderEmptyState.tsx`)**: tracked file with zero imports anywhere in the codebase since M7 completed all 7 real views; recommend deletion.
3. **Orphaned duplicate data file (`frontend/src/data/gateRailData.ts`)**: tracked file with zero remaining consumers after decoupling `Topbar.tsx` and `BeforeAfterScrubber.tsx` onto `services/mockData.ts`; duplicates sample metrics already guarded by `test_contract_drift.py`; recommend deletion.
4. **Non-conforming doc filename (`docs/design/DESIGN_BRIEF_v2.md`)**: does not follow `NN-UPPER-KEBAB.md`; recommend renaming to `docs/design/11-DESIGN-BRIEF-V2.md` (or `14-DESIGN-BRIEF-V2.md`) and updating links.
5. **Unused `.gitkeep` (`docs/screenshots/.gitkeep`)**: Playwright saves verified PNGs to `test-results/screenshots/`; recommend removing `docs/screenshots/` if not used for static doc embeds.
