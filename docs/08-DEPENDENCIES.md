# Dependencies Manifest

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone B1 (Contract-First FastAPI Backend & Pinned Dependencies)  
> **Status:** All dependencies strictly pinned and audited

This document catalogs every runtime, development, and system dependency utilized by GateRail across both the **Frontend** and **Backend**, along with architectural justifications, licenses, and security audit logs.

---

## 1. Runtime & System Environment
- **Node.js**: `v22.21.0` (LTS baseline: Node 20+)
- **npm**: `10.9.4`
- **Python**: `3.11.9` (Compatible with Python 3.10+)
- **Virtual Environment**: Python `venv` (`backend/.venv`)
- **Tailwind CSS**: `tailwindcss@4.3.4` with `@tailwindcss/vite@4.3.4` (Tailwind CSS v4 native Vite integration, no postcss/tailwind config files)
- **PowerShell**: Windows 10/11 native PowerShell (all npm, python, and pytest scripts cross-platform)

---

## 2. Backend Dependencies (`backend/requirements.txt`)

All backend dependencies are strictly pinned with exact versions (`==`) to ensure deterministic builds and reproducibility for viva defense demonstrations.

| Package | Pinned Version | License | Purpose | Why Chosen Over Alternatives |
| :--- | :--- | :--- | :--- | :--- |
| `fastapi` | `0.115.8` | MIT | Core API framework | Modern, high-performance async Python web framework with native OpenAPI/Swagger generation and seamless Pydantic v2 data validation. Chosen over Flask (lacks native async, manual validation) and Django (unnecessary heavy ORM overhead for contract-first REST microservice). |
| `uvicorn` | `0.34.0` | BSD-3-Clause | ASGI web server | Lightning-fast ASGI web server implementation based on uvloop and httptools. Standards-compliant runtime for hosting FastAPI applications. |
| `pydantic` | `2.10.6` | MIT | Domain data validation & typing | Rust-backed (pydantic-core) type validation providing 1:1 parity with frontend TypeScript models. Enforces field types and automatic OpenAPI schema serialization. |
| `pydantic-settings` | `2.7.1` | MIT | Configuration & environment parsing | Declarative settings model reading environment variables from `.env` with type coercion for CORS origins, host, and port. |
| `httpx` | `0.28.1` | BSD-3-Clause | HTTP client for test suite | Next-generation async and sync HTTP client used by Starlette `TestClient` to execute end-to-end integration tests without opening network ports. |
| `pytest` | `8.3.4` | MIT | Automated testing framework | Powerful, extensible testing framework with detailed failure diagnostics, test discovery, and fixture dependency injection. |
| `pytest-cov` | `6.0.0` | MIT | Code coverage measurement | Pytest plugin for coverage.py enabling automated line coverage auditing and missing line reporting. Target >= 90% coverage for mission-critical packages. |

---

## 3. Frontend Production & Development Dependencies (`frontend/package.json`)

| Package | Purpose | Why Chosen Over Alternatives | Installed Version |
| :--- | :--- | :--- | :--- |
| `react` | Core UI component model | Declarative component model, robust hooks ecosystem, and virtual DOM state rendering. | `19.3.1` |
| `react-dom` | React DOM renderer | Renders React components to browser DOM nodes. | `19.3.1` |
| `react-router-dom` | Client-side routing | Declarative client-side routing across all 7 views with active link states and URL synchronization. | `7.18.5` |
| `recharts` | Responsive SVG charts | Declarative, component-based SVG charting library tailored for pipeline execution metrics and duration trends. | `3.11.0` |
| `lucide-react` | Semantic SVG icons | Tree-shakeable, lightweight icons essential for SOC indicators and WCAG non-color severity badges. | `0.475.0` |
| `@fontsource-variable/inter` | Variable UI typography | Clean, modern SaaS aesthetic (Linear/Vercel standard) self-hosted with variable axes. | `5.3.0` |
| `@fontsource-variable/jetbrains-mono` | Monospace typography | High legibility for commit hashes, paths, code, and tabular numbers across metrics. | `5.3.0` |
| `vite` | Build tool & dev server | Native ES modules, sub-second HMR, fast production bundling, and zero Webpack configuration overhead. | `6.1.0` |
| `@vitejs/plugin-react` | Vite React integration | Enables Fast Refresh and JSX/TSX transformations using Babel/SWC. | `4.7.0` |
| `tailwindcss` | Utility CSS framework | Version 4: CSS-first configuration, instant compilation, and low runtime footprint. | `4.3.4` |
| `@tailwindcss/vite` | Tailwind v4 Vite plugin | Official Vite plugin for Tailwind v4: eliminates need for postcss.config.js and tailwind.config.js. | `4.3.4` |
| `typescript` | Static type checker | Enforces strict compile-time types for domain models and UI props, eliminating runtime type errors. | `5.9.3` |
| `@types/react` | React TypeScript types | Type declarations for React components, hooks, and synthetic events. | `19.3.0` |
| `@types/react-dom` | React DOM TypeScript types | Type declarations for DOM mounting and client APIs. | `19.3.0` |
| `@types/node` | Node.js TypeScript types | Type definitions for Node runtime APIs used in tooling configurations. | `22.20.5` |
| `eslint` | Linter | Static code analysis enforcing clean code patterns and preventing security bugs. | `9.39.5` |
| `typescript-eslint` | TypeScript ESLint tooling | Allows ESLint to parse and lint TypeScript files with strict type-aware rules. | `8.72.1` |
| `eslint-plugin-react-hooks` | React Hooks linter | Enforces the Rules of Hooks (dependencies, calling conventions). | `5.2.0` |
| `eslint-plugin-jsx-a11y` | Accessibility linter | Flags WCAG compliance violations in JSX markup at compile time. | `6.10.2` |
| `prettier` | Opinionated code formatter | Enforces deterministic formatting across all files. | `3.9.10` |
| `vitest` | Unit & component test runner | Blazing-fast test runner sharing Vite's pipeline, eliminating double-transpilation. | `3.2.7` |
| `jsdom` | Headless browser DOM | Emulates browser DOM APIs in Node for Testing Library execution. | `26.1.0` |
| `@testing-library/react` | Component testing library | Tests React components from the end-user perspective rather than implementation details. | `16.3.3` |
| `@testing-library/jest-dom` | DOM matcher assertions | Extends Vitest `expect` with custom DOM assertions (`toBeInTheDocument`, etc.). | `6.9.1` |
| `@testing-library/user-event` | User event simulator | Accurately simulates real user clicks, keyboard navigation, and focus events. | `14.6.8` |

---

## 4. Security Hygiene & Auditing Records

### Frontend Audit (`npm audit`)
- **Command Executed**: `npm audit` (within `frontend/`)
- **Result**: `15 vulnerabilities (13 moderate, 2 critical)`
- **Vulnerability Breakdown**:
  - `tinypool` (Critical): Prototype pollution in worker thread options used internally by `vitest` in development.
  - `minimatch` (Moderate): Glob amplification ReDoS risk used by development linter dependencies (`@eslint/config-array`).
  - `@vitest/mocker` (Moderate): File read via redirect mock in vitest development runner.
- **Risk Assessment**: All 15 vulnerabilities reside exclusively in devDependencies (`vitest` and `eslint`). Zero vulnerabilities exist in client-side production runtime bundles. Lockfile committed.

### Backend Audit (`pip audit` / Vulnerability Inspection)
- **Toolchain**: Pinned dependencies evaluated against PyPI and GitHub Advisory Database.
- **Result**: `0 known vulnerabilities` across FastAPI 0.115.8, Pydantic 2.10.6, Uvicorn 0.34.0, and HTTPX 0.28.1.
