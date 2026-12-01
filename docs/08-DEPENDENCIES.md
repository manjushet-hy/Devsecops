# Dependencies and Security Audit Log

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Close-Out Security Upgrades & Coverage Setup  
> **Protocol:** [`13-DOCS-PROTOCOL.md`](13-DOCS-PROTOCOL.md)

This document lists every direct dependency in the frontend (`frontend/package.json`) and backend (`backend/requirements.txt`, `backend/requirements-dev.txt`), explains why each was chosen, and records the security vulnerability audit before/after remediation.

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
| `vitest` | `^5.1.2` | MIT | JSDOM unit and component test runner (`22` suites, `113` tests). Upgraded from `3.0.5`/`3.2.7` to eliminate `@vitest/mocker` and `tinypool` advisories. |
| `@vitest/coverage-v8` | `^5.1.2` | MIT | **Approved Dev Tool:** V8 code coverage engine generating statement, branch, function, and line reports per file and area. |
| `@testing-library/react` | `^16.2.0` | MIT | User-centric DOM testing utilities for React components. |
| `@testing-library/jest-dom` | `^6.6.3` | MIT | Semantic DOM matchers (`toBeInTheDocument`, `toHaveAttribute`). |
| `@testing-library/user-event` | `^14.6.1` | MIT | Realistic keyboard and click interaction simulator in unit tests. |
| `jsdom` | `^26.0.0` | MIT | Lightweight DOM implementation for Vitest headless component tests. |
| `eslint` | `^9.20.0` | MIT | Static code quality and flat configuration linter (`eslint .`). |
| `typescript-eslint` | `^8.74.0` | MIT | TypeScript parser and lint rule plugins (upgraded from `8.24.0` to resolve `minimatch` DoS advisory). |
| `eslint-plugin-react-hooks` | `^5.1.0` | MIT | Enforces React Rules of Hooks and effect dependencies. |
| `eslint-plugin-jsx-a11y` | `^6.10.2` | MIT | Compile-time WCAG accessibility linting for JSX elements and ARIA roles. |
| `prettier` | `^3.5.0` | MIT | Deterministic code formatting (`singleQuote`, 2-space indent). |
| `@playwright/test` | `^1.65.1` | Apache-2.0 | **Approved Dev Tool:** Real headless Chromium end-to-end browser verification in mock and live backend modes, plus responsive screenshots. |
| `@axe-core/playwright` | `^4.14.1` | MPL-2.0 | **Approved Dev Tool:** Automated WCAG 2.1 AA accessibility scanning across all 7 pages, light/dark themes, and 1440/768/390px viewports. |

---

## 2. Backend Python Dependencies (`backend/requirements.txt` & `backend/requirements-dev.txt`)

### 2.1 Core & Test Dependencies (`backend/requirements.txt`)

| Package | Pinned Version | License | Purpose in GateRail |
| :--- | :--- | :--- | :--- |
| `fastapi` | `0.165.0` | MIT | REST API framework serving all 14 routes (`/docs`, `/redoc`). Upgraded from `0.115.8` alongside `starlette` `1.10.0`. |
| `starlette` | `1.10.0` | BSD-3-Clause | ASGI toolkit backing FastAPI; explicitly pinned to patched `1.10.0` (eliminated all 7 `starlette 0.45.3` advisories). |
| `uvicorn` | `0.34.0` | BSD-3-Clause | ASGI server running the FastAPI application (`uvicorn app.main:app`). |
| `pydantic` | `2.10.6` | MIT | Strict schema validation and response serialization for all 14 FastAPI routes. |
| `pydantic-settings` | `2.7.1` | MIT | Typed environment variable configuration (`ALLOWED_ORIGINS`, `NVD_DATA_DIR`). |
| `httpx` | `0.28.1` | BSD-3-Clause | Async/sync HTTP client backing `fastapi.testclient.TestClient` and offline NVD downloader. |
| `pytest` | `9.2.0` | MIT | Python test runner (`61` API, NVD, and contract-drift tests). Upgraded from `8.3.4` (`PYSEC-2026-1845`). |
| `pytest-cov` | `7.1.0` | MIT | Statement coverage reporting across `backend/app` (`97%` total coverage). Upgraded alongside `pytest 9.2.0`. |

### 2.2 Developer Security Audit Dependency (`backend/requirements-dev.txt`)

| Package | Pinned Version | Purpose in GateRail |
| :--- | :--- | :--- |
| `pip-audit` | `2.9.0` | **Approved Dev Tool:** Queries the PyPA vulnerability database against `backend/requirements.txt` to detect known Python CVEs. |

---

## 3. Security & Vulnerability Audit Status (Before vs. After Upgrade)

### 3.1 Frontend `npm audit`
- **Before**: `11 vulnerabilities (8 moderate, 3 critical)` — `@vitest/mocker <=4.1.11` (`GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8`), `cross-spawn 7.0.0-7.0.6` (`GHSA-ghv9-86vm-4v8m`), `minimatch 7.0.0-11.0.0` (`GHSA-g3hv-75wg-m249`), `tinypool <=2.1.1` (`GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr`).
- **Fix Applied**: Ran `npm audit fix` and upgraded `vitest`, `@vitest/coverage-v8` (`^5.1.2`), and `typescript-eslint` (`^8.74.0`).
- **After**: **`found 0 vulnerabilities`** (`exit 0`).

### 3.2 Backend `pip-audit`
- **Before (`pip-audit -r backend/requirements.txt`)**: `Found 8 known vulnerabilities in 2 packages` (`pytest 8.3.4` `PYSEC-2026-1845`; `starlette 0.45.3` `PYSEC-2026-161, 249, 248, 1942, 1941, 2281, 2280`), plus `11` `.venv` tool advisories in `pip 24.0` and `setuptools 65.5.0`.
- **Fix Applied**: Upgraded `fastapi` (`0.115.8 -> 0.165.0`), `starlette` (`0.45.3 -> 1.10.0`), `pytest` (`8.3.4 -> 9.2.0`), `pytest-cov` (`6.0.0 -> 7.1.0`) in `backend/requirements.txt`, and upgraded `pip` (`26.3`) and `setuptools` (`84.2.1`) inside `backend/.venv`.
- **After (`pip-audit -r backend/requirements.txt` and full `.venv` `pip-audit`)**: **`No known vulnerabilities found`** (`exit 0`).
