# Dependencies and Security Audit Log

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** End-to-End Audit & E2E Hardening  
> **Protocol:** [`13-DOCS-PROTOCOL.md`](13-DOCS-PROTOCOL.md)

This document lists every direct dependency in the frontend (`frontend/package.json`) and backend (`backend/requirements.txt`, `backend/requirements-dev.txt`), explains why each was chosen, and records the latest raw vulnerability audit findings.

---

## 1. Frontend Dependencies (`frontend/package.json`)

### 1.1 Runtime Dependencies

| Package | Version | License | Purpose in GateRail |
| :--- | :--- | :--- | :--- |
| `react` | `^19.0.0` | MIT | Core UI component library and state hooks. |
| `react-dom` | `^19.0.0` | MIT | DOM rendering engine for the React client application. |
| `react-router-dom` | `^7.1.5` | MIT | Client-side routing across all 7 operational views (`/`, `/runs`, `/findings`, `/checklist`, `/stages`, `/policy`, `/evidence`). |
| `recharts` | `^3.11.0` | MIT | Responsive SVG chart library rendering the pipeline duration trend chart on `/runs`. |
| `lucide-react` | `^0.475.0` | ISC | Clean 1.5px stroke icon set pairing icons with semantic status and severity labels. |
| `@fontsource-variable/inter` | `^5.3.0` | OFL-1.1 | Self-hosted variable UI sans-serif font (no external Google Fonts CDN dependency). |
| `@fontsource-variable/jetbrains-mono` | `^5.3.0` | OFL-1.1 | Self-hosted variable monospace font for CVEs, git commit SHAs, YAML, and SHA-256 digests. |

### 1.2 Development & Verification Dependencies

| Package | Version | License | Purpose in GateRail |
| :--- | :--- | :--- | :--- |
| `vite` | `^6.1.0` (built `7.3.7` runtime) | MIT | Development server (`127.0.0.1:5173`) and Rollup production bundler. |
| `@vitejs/plugin-react` | `^4.3.4` | MIT | Fast Refresh and JSX compilation transform for Vite. |
| `tailwindcss` | `^4.0.6` | MIT | CSS-first utility styling framework (`@theme` and `@custom-variant dark` tokens in `src/index.css`). |
| `@tailwindcss/vite` | `^4.0.6` | MIT | First-party Vite compiler plugin for Tailwind CSS v4. |
| `typescript` | `^5.7.3` | Apache-2.0 | Strict compile-time type checker (`tsc --noEmit` / `tsc -b`). |
| `@types/react` | `^19.0.8` | MIT | TypeScript definitions for React 19. |
| `@types/react-dom` | `^19.0.3` | MIT | TypeScript definitions for React DOM 19. |
| `@types/node` | `^22.13.1` | MIT | Node.js type definitions for Vite config, Playwright config, and CLI test utilities. |
| `vitest` | `^3.0.5` (`3.2.7` installed) | MIT | Fast JSDOM unit and component test runner (`22` suites, `113` tests). *(Note: `@vitest/coverage-v8` is not installed.)* |
| `@testing-library/react` | `^16.2.0` | MIT | User-centric DOM testing utilities for React components. |
| `@testing-library/jest-dom` | `^6.6.3` | MIT | Semantic DOM matchers (`toBeInTheDocument`, `toHaveAttribute`). |
| `@testing-library/user-event` | `^14.6.1` | MIT | Realistic keyboard and click interaction simulator in unit tests. |
| `jsdom` | `^26.0.0` | MIT | Lightweight DOM implementation for Vitest headless component tests. |
| `eslint` | `^9.20.0` | MIT | Static code quality and flat configuration linter (`eslint .`). |
| `typescript-eslint` | `^8.24.0` | MIT | TypeScript parser and lint rule plugins. |
| `eslint-plugin-react-hooks` | `^5.1.0` | MIT | Enforces React Rules of Hooks and effect dependencies. |
| `eslint-plugin-jsx-a11y` | `^6.10.2` | MIT | Compile-time WCAG accessibility linting for JSX elements and ARIA roles. |
| `prettier` | `^3.5.0` | MIT | Deterministic code formatting (`singleQuote`, 2-space indent). |
| `@playwright/test` | `^1.65.1` | Apache-2.0 | **Approved Dev Tool:** Real headless Chromium end-to-end browser verification in mock and live backend modes, plus responsive screenshots. |
| `@axe-core/playwright` | `^4.14.1` | MPL-2.0 | **Approved Dev Tool:** Automated WCAG 2.1 AA accessibility scanning across all 7 pages, light/dark themes, and 1440/768/390px viewports. |

---

## 2. Backend Python Dependencies (`backend/requirements.txt` & `backend/requirements-dev.txt`)

### 2.1 Core & Test Dependencies (`backend/requirements.txt`)

| Package | Pinned / Installed | License | Purpose in GateRail |
| :--- | :--- | :--- | :--- |
| `fastapi` | `0.115.8` | MIT | REST API framework serving pipeline summaries, runs, findings, evidence, policy decisions, and NVD CVEs (`/docs`, `/redoc`). |
| `uvicorn` | `0.34.0` | BSD-3-Clause | ASGI server running the FastAPI application (`uvicorn app.main:app`). |
| `pydantic` | `2.10.6` | MIT | Strict schema validation and response serialization for all 14 FastAPI routes. |
| `pydantic-settings` | `2.7.1` | MIT | Typed environment variable configuration (`ALLOWED_ORIGINS`, `NVD_DATA_DIR`). |
| `python-dotenv` | `1.2.4` | BSD-3-Clause | Reads optional `.env` overrides in local development. |
| `httpx` | `0.28.1` | BSD-3-Clause | Async/sync HTTP client backing `fastapi.testclient.TestClient` and offline NVD downloader. |
| `pytest` | `8.3.4` | MIT | Python test runner (`61` API, NVD, and contract-drift tests). |
| `pytest-cov` | `6.0.0` | MIT | Statement coverage reporting across `backend/app` (`97%` total coverage). |

### 2.2 Developer Security Audit Dependency (`backend/requirements-dev.txt`)

| Package | Pinned Version | Purpose in GateRail |
| :--- | :--- | :--- |
| `pip-audit` | `2.9.0` | **Approved Dev Tool:** Queries the PyPA vulnerability database against `backend/requirements.txt` to detect known Python CVEs. |

---

## 3. Security & Vulnerability Audit Status

### 3.1 Frontend `npm audit` (Latest Verification)
Command: `cd frontend; npm audit` (Exit code `1`, `11 vulnerabilities (8 moderate, 3 critical)` — all inside **development/test toolchain** transitive dependencies; zero runtime production bundle vulnerabilities reported):

- `@vitest/mocker <=4.1.11` (`moderate`): `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8` (`vitest` transitive dev dependency; fix requires `npm audit fix --force` upgrading `vitest` to `5.1.2`).
- `cross-spawn 7.0.0 - 7.0.6` (`critical`): `GHSA-ghv9-86vm-4v8m` (Windows batch spawning issue; non-breaking `npm audit fix` available).
- `minimatch 7.0.0 - 11.0.0` (`moderate`): `GHSA-g3hv-75wg-m249` (inside `@typescript-eslint/typescript-estree`; non-breaking `npm audit fix` available).
- `tinypool <=2.1.1` (`critical`): `GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr` (`vitest` transitive worker pool; fix requires breaking upgrade to `vitest@5.1.2`).

### 3.2 Backend `pip-audit -r backend/requirements.txt` (Latest Verification)
Command: `.\backend\.venv\Scripts\pip-audit.exe -r backend/requirements.txt` (Exit code `1`, `Found 8 known vulnerabilities in 2 packages`):

| Package | Installed Version | Vulnerability ID | Fix Version(s) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `pytest` | `8.3.4` | `PYSEC-2026-1845` | `9.0.3` | Dev/test runner only (not deployed at runtime). |
| `starlette` | `0.45.3` | `PYSEC-2026-161` | `1.0.1` | Transitive dependency pinned via `fastapi==0.115.8`. |
| `starlette` | `0.45.3` | `PYSEC-2026-249` | `1.3.1` | Transitive dependency pinned via `fastapi==0.115.8`. |
| `starlette` | `0.45.3` | `PYSEC-2026-248` | `1.3.0` | Transitive dependency pinned via `fastapi==0.115.8`. |
| `starlette` | `0.45.3` | `PYSEC-2026-1942` | `0.49.1` | Transitive dependency pinned via `fastapi==0.115.8`. |
| `starlette` | `0.45.3` | `PYSEC-2026-1941` | `0.47.2` | Transitive dependency pinned via `fastapi==0.115.8`. |
| `starlette` | `0.45.3` | `PYSEC-2026-2281` | `1.1.0` | Transitive dependency pinned via `fastapi==0.115.8`. |
| `starlette` | `0.45.3` | `PYSEC-2026-2280` | `1.1.0` | Transitive dependency pinned via `fastapi==0.115.8`. |

> [!NOTE]
> Upgrading `fastapi`/`starlette`, `pytest`, or `vitest` (`npm audit fix --force`) is deferred pending explicit approval because it changes locked dependency versions outside this audit task.
