# Dependencies Manifest

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M1 (Docs Migration), commit pending

This document catalogs every runtime, development, and system dependency utilized by GateRail, along with architectural justifications and security audit logs.

---

## 1. Runtime & System Environment
- **Node.js**: `v22.21.0` (LTS baseline: Node 20+)
- **npm**: `10.9.4`
- **Tailwind CSS**: `tailwindcss@4.3.4` with `@tailwindcss/vite@4.3.4` (Tailwind CSS v4 native Vite integration, no postcss/tailwind config files)
- **PowerShell**: Windows 10/11 native PowerShell (all npm commands and scripts cross-platform)

---

## 2. Production & Development Dependencies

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

## 3. Security Hygiene: npm Audit Record
- **Command Executed**: `npm audit` (within `frontend/`)
- **Result**: `15 vulnerabilities (13 moderate, 2 critical)`
- **Vulnerability Breakdown**:
  - `tinypool` (Critical): Prototype pollution in worker thread options used internally by `vitest` in development.
  - `minimatch` (Moderate): Glob amplification ReDoS risk used by development linter dependencies (`@eslint/config-array`).
  - `@vitest/mocker` (Moderate): File read via redirect mock in vitest development runner.
- **Risk Assessment**: All 15 vulnerabilities reside exclusively in devDependencies (`vitest` and `eslint`). Zero vulnerabilities exist in client-side production runtime bundles. Lockfile committed.

