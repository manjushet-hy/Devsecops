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
- 🗃️ [`docs/09-MOCK-DATA-REGISTER.md`](docs/09-MOCK-DATA-REGISTER.md) — Inventory of dummy datasets and backend mapping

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
- **PowerShell**: Windows 10/11 native PowerShell

### Quick Start
1. Open PowerShell and navigate into the `frontend` folder:
   ```powershell
   cd frontend
   ```
2. Copy the environment configuration template:
   ```powershell
   Copy-Item .env.example .env
   ```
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

## 4. Quality Verification Commands

Run all verification scripts from the `frontend/` directory:

```powershell
# Type-checking
npm run type-check

# Linting (ESLint + jsx-a11y)
npm run lint

# Unit & Component Tests (Vitest)
npm run test

# Production Build
npm run build
```

---

## 5. Security & Viva Defense Standards
- **No Secrets in Frontend**: Every variable starting with `VITE_` is public in browser bundles. Real secrets are managed via AWS Secrets Manager.
- **Accessibility**: WCAG AA compliant contrast, keyboard navigation focus rings (`:focus-visible`), and semantic signaling (severity is never signaled by color alone).
- **Pure Logic Isolation**: Kyverno policy admission evaluation is isolated in a pure function with comprehensive unit test coverage.
