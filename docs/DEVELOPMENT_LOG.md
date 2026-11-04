# Development Log: DevSecOps Pipeline with Policy-as-Code

> **Student Guide & Viva Rationale:**
> This document is the single source of truth for the engineering journey, architectural decisions, and verification steps of this project.
> In engineering vivas, examiners evaluate not only *what* code exists, but *why* specific trade-offs were made, *how* vulnerabilities are detected and governed, and *how* the pipeline enforces automated guardrails without relying on manual audits.

---

## 1. Project Context and Scope

### 1.1 Project Mission
"DevSecOps Pipeline with Policy-as-Code" is a final-year engineering project on AWS. It takes an application from commit to production with an automated security check at every stage, and a failure at any gate stops the pipeline immediately ("fail-secure").

The pipeline architecture and tooling are defined as follows:
- **GitHub Actions**: Orchestrates the entire CI/CD pipeline lifecycle across all security gates.
- **Gitleaks**: Scans commits and repository history to detect hardcoded secrets, tokens, and credentials.
- **SonarCloud**: Conducts static code analysis (SAST) to detect code smells, bugs, and security hotspots.
- **Checkov**: Scans Infrastructure as Code (Terraform, Dockerfiles, and Kubernetes manifests) for security misconfigurations.
- **Trivy**: Scans container images for CVEs; the build fails on critical vulnerabilities.
- **Cosign**: Cryptographically signs validated container images pushed to Amazon ECR.
- **Kyverno**: Kubernetes admission controller (NOT Open Policy Agent) deployed on the cluster to reject unsigned images, root containers, and unapproved registries at admission time.
- **OWASP ZAP**: Conducts Dynamic Application Security Testing (DAST) on the running application in staging.
- **AWS Secrets Manager**: Securely stores application and infrastructure credentials.
- **Terraform**: Codifies and provisions all cloud infrastructure on AWS.

The final result is a before-and-after comparison on a deliberately vulnerable application, measuring:
1. Vulnerabilities (CVE count and severity)
2. Leaked secrets
3. Misconfigurations (IaC & Kubernetes)
4. OWASP ZAP alerts
5. Unsigned images admitted
6. Added pipeline run time (derived from stage durations)

### 1.2 Current Scope & Scope Guard
- **In Scope (Current Focus)**: Build ONLY the front-end security dashboard displaying the DevSecOps pipeline results. The backend (FastAPI) will be integrated later, so the dashboard utilizes typed static sample data behind an abstracted services layer.
- **Explicitly Out of Scope**: Do NOT build a Node.js or any backend API, SAST or SCA scanning tools, OPA/Rego policies, Dockerfiles, Kubernetes manifests, pre-commit hooks, or a custom pipeline runner. The intentionally vulnerable demo application is also built separately later.
- **Tool Integrity Rule**: Tools named in this specification (GitHub Actions, Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, OWASP ZAP, AWS Secrets Manager, Terraform) must never be replaced with alternatives without explicit prior approval.

---

## 2. Append-Only Development History

### [DL-001] 2026-11-04T10:15:00+05:30 — Milestone 0: Repository Initialization & Governance Setup
- **Type**: Config / Design decision
- **Milestone**: Milestone 0 — Repository Setup & Governance
- **What was done**:
  - Initialized a clean Git repository in `d:\DevSecops`.
  - Configured a comprehensive `.gitignore` preventing accidental commits of secret keys (`*.pem`, `*.key`), environment credentials (`.env*`), build outputs, and dependencies (`node_modules`).
  - Added a safe `.env.example` template displaying available configuration parameters with placeholder values.
  - Established `docs/DEVELOPMENT_LOG.md` as the unified append-only project log, adhering to the student viva defense documentation standard.
- **Why it was done**:
  - *Engineering rationale*: Secret leakage is one of the most common and catastrophic DevSecOps vulnerabilities. Establishing `.gitignore` and `.env.example` before writing code enforces baseline hygiene. Setting up the development log upfront provides a traceable record of every design decision.
  - *Alternatives considered & rejected*:
    - *Relying on developers to remember not to commit `.env`*: Rejected as error-prone; violates automated security principles.
    - *Writing documentation only after completing code*: Rejected because viva defense requires explaining *why* decisions were made at each step; post-hoc logs miss alternative trade-offs.
- **Files created or modified**:
  - `.gitignore`: Ignores sensitive environment variables, secrets, dependencies, logs, and build artifacts.
  - `.env.example`: Provides a non-sensitive template for local environment variables.
  - `docs/DEVELOPMENT_LOG.md`: Single append-only documentation file for project history, dependencies, and viva rationale.
- **How to verify**:
  - Run `git status` in PowerShell: Verify only `.gitignore`, `.env.example`, and `docs/DEVELOPMENT_LOG.md` are staged/untracked.
  - Run `git check-ignore -v .env`: Verify that any file named `.env` is correctly ignored by git rules.
- **Risks, limits or follow-ups**:
  - *Limits*: Git ignore rules prevent accidental staging, but pre-commit secret scanners (e.g., Gitleaks) are needed to detect hardcoded secrets inside tracked files.
  - *Follow-up*: Milestone 1 will establish the project runtime, core application architecture, and linting/testing foundation.

### [DL-002] 2026-11-04T10:25:00+05:30 — Scope Correction & Agent Rules Definition
- **Type**: Change
- **Milestone**: Milestone 0 Correction & Frontend Dashboard Architecture Definition
- **References**: [DL-001]
- **Previous behaviour**: Entry DL-001 and earlier roadmap incorrectly framed the scope as building a generic Node.js microservice, standalone SAST/SCA tooling, OPA/Rego policies, and a custom pipeline runner.
- **New behaviour**: Corrected the project context and scope to the true AWS DevSecOps Pipeline specification (GitHub Actions, Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, OWASP ZAP, AWS Secrets Manager, Terraform). The active implementation scope is strictly restricted to building the front-end security operations dashboard (React + Vite + TypeScript + Tailwind CSS) using typed static sample data behind a services layer. Created `AGENTS.md` to persist project rules and scope guards across all tasks.
- **Reason for the change**: Align strictly with the senior engineering brief and prevent out-of-scope backend or pipeline development.
- **Files created or modified**:
  - `.gitignore`: Added `.env.*` with exception `!.env.example`, `.vite/`, `*.tsbuildinfo`, `.eslintcache`.
  - `.env.example`: Replaced Node variables with Vite configuration (`VITE_API_BASE_URL`, `VITE_USE_MOCK_DATA`) and added security notice.
  - `docs/DEVELOPMENT_LOG.md`: Rewrote Section 1 and Section 6, appended DL-002, updated File Index.
  - `AGENTS.md`: Established persistent agent instructions, scope guard, and viva code standards.
- **How to verify**:
  - Inspect `docs/DEVELOPMENT_LOG.md` to confirm DL-001 is preserved and DL-002 documents the change.
  - Run `git check-ignore -v .env.local` to verify `.env.*` ignore rule works while `.env.example` is tracked.
  - Verify `AGENTS.md` exists and contains the complete scope guard and coding rules.
- **Risks, limits or follow-ups**:
  - *Risks*: Ensuring mock data accurately mirrors future FastAPI and tool outputs so switching to real endpoints later requires zero UI refactoring.
  - *Follow-up*: Scaffold the React + Vite + TypeScript application and establish design tokens and mock service layer.

### [DL-003] 2026-11-04T10:30:00+05:30 — Reconcile AGENTS.md with Complete Brief & Workflow Structure
- **Type**: Change
- **Milestone**: Milestone 0 — Setup & Governance Finalization
- **References**: [DL-001], [DL-002]
- **Previous behaviour**: `AGENTS.md` was drafted before the full brief was received, lacking exact wording for the Section 9 documentation protocol, Section 8 security hygiene rules, planned REST API endpoints in Section 7, exact milestones M0–M7 with review checkpoints in Section 10, and Section 11 definition of done.
- **New behaviour**: Fully reconciled `AGENTS.md` with Sections 2 (Scope Guard), 7 (Services Layer API Contracts), 8 (Security Hygiene), 9 (Documentation Protocol), 10 (Milestones & How to Work), and 11 (Definition of Done). Retained all design tokens and SOC dashboard requirements.
- **Why it was done**:
  - *Engineering rationale*: Governance rules must be canonically codified in the repository root so all AI agent sessions adhere to the exact same scope guard, hygiene constraints, and documentation protocol without drift.
  - *Alternatives considered & rejected*: Leaving instructions scattered in chat transcripts. Rejected because chat context compacts or resets across sessions, while `AGENTS.md` permanently governs workspace actions.
- **Files created or modified**:
  - `AGENTS.md`: Updated with complete Sections 2, 7, 8, 9, 10, 11 and technical standards.
  - `docs/DEVELOPMENT_LOG.md`: Appended entry DL-003, updated Section 6 next steps to mirror milestones M1–M7.
- **How to verify**:
  - Review `AGENTS.md` to verify exact inclusion of Scope Guard, Documentation Protocol, Security Hygiene, Planned API endpoints, and Milestones M0–M7.
  - Check `docs/DEVELOPMENT_LOG.md` to ensure append-only log sequence (DL-001, DL-002, DL-003).
- **Risks, limits or follow-ups**:
  - *Follow-up*: Present 5-line scope restatement and comprehensive implementation plan; wait for explicit user approval before scaffolding M1.

### [DL-004] 2026-11-04T10:38:00+05:30 — Implementation Plan Amendments & Frontend Folder Relocation
- **Type**: Change
- **Milestone**: Milestone 0 — Setup & Governance Finalization
- **References**: [DL-001]
- **Previous behaviour**: In DL-001 and DL-002, the dashboard was planned directly in the repository root (with `.env.example` placed at root), and the initial architecture lacked explicit Tailwind v4 Vite integration details, static teaching content segregation, and the `/api/stage-analysis` endpoint.
- **New behaviour**:
  - Relocated the front-end application into a dedicated `frontend/` subdirectory (`frontend/package.json`, `frontend/vite.config.ts`, `frontend/src/`, `frontend/.env.example`). Root `.env.example` removed.
  - Repository root strictly reserved for cross-cutting governance (`AGENTS.md`, `docs/DEVELOPMENT_LOG.md`, `.gitignore`, root `README.md`) and future adjacent directories (`backend/`, `app/`, `terraform/`, `k8s/`).
  - Adopted Tailwind CSS v4 native Vite integration (`@tailwindcss/vite` plugin, `@import "tailwindcss"` in `src/index.css`, `@theme` design tokens; no `tailwind.config.js` or `postcss.config.js`).
  - Added domain model `ToolAnalysis` and endpoint `GET /api/stage-analysis`.
  - Segregated static pedagogical content (lessons table, common developer mistakes) into `src/content/`.
  - Enforced strict mock switching via `VITE_USE_MOCK_DATA` with no silent fallbacks, artificial skeleton delays, and dev error/loading test triggers.
  - Confirmed lean state management using a lightweight `useAsync` hook (no React Query or external state managers).
  - Defined accessible chart standards (text summaries, ARIA labels, visually hidden data tables).
  - Finalized official evidence report scope: Gitleaks, Checkov, Trivy, ZAP, SonarCloud quality-gate status, Cosign signature, and Kyverno policy report (SARIF excluded).
  - Scoped Milestone M1 strictly to frontend scaffolding, tooling config, design tokens, theme provider/toggle, common primitives, placeholder routes, and app shell. Data layer deferred to M2.
- **Why it was done**:
  - *Engineering rationale*: Moving the application into `frontend/` establishes clean multi-tier repository architecture, ensuring subsequent backend (FastAPI), vulnerable demo application, Terraform, and Kubernetes directories can coexist without configuration collisions. Vite natively reads `.env` files from its project root directory (`frontend/`).
  - *Alternatives considered & rejected*: Monolithic root scaffolding. Rejected because placing frontend configuration and `node_modules` at the root creates severe clutter and tooling conflicts once backend and infrastructure code are added.
- **Files created or modified**:
  - `.env.example`: Removed from root (`git rm .env.example`).
  - `frontend/.env.example`: Created with client-safe environment variables and security advisory.
  - `AGENTS.md`: Updated to reflect `frontend/` pathing, scope guard, and the `/api/stage-analysis` endpoint.
  - `docs/DEVELOPMENT_LOG.md`: Appended entry DL-004, updated File Index and Next Steps.
- **How to verify**:
  - Run `git status`: Verify root `.env.example` deletion is staged and `frontend/.env.example` is tracked.
  - Verify `AGENTS.md` documents the `frontend/` directory boundary.
- **Risks, limits or follow-ups**:
  - *Risks*: Working directory discipline: all npm scripts and Vite commands must be run within `frontend/`.
  - *Follow-up*: Execute Milestone M1 scaffolding within `frontend/` and pause for user review.

---

## 3. Dependency Table

| Package | Purpose | Why Chosen Over Alternatives | Installed Version |
| :--- | :--- | :--- | :--- |
| *(None yet installed)* | Baseline repository setup | Standard Git & Markdown tools utilized initially; frontend dependencies to follow in scaffolding | N/A |

---

## 4. File Index

| File Path | Purpose |
| :--- | :--- |
| `.gitignore` | Prevents secrets, `.env` files, Vite cache, build outputs, and dependencies from being tracked by git. |
| `frontend/.env.example` | Template demonstrating expected Vite environment variables without exposing secrets. |
| `AGENTS.md` | Persistent rules, scope guard, and code standards for AI agents working on this repository. |
| `docs/DEVELOPMENT_LOG.md` | Single source of truth: append-only development log, viva rationale, dependencies, and file index. |

---

## 5. Errors Encountered and Solutions

| ID | Issue Description | Root Cause | Solution & Verification |
| :--- | :--- | :--- | :--- |
| *ERR-000* | No errors encountered during initial repository initialization. | N/A | Git repository and baseline governance files verified clean via PowerShell git commands. |

---

## 6. Known Issues and Next Steps

- **Known Issues**:
  - Frontend dashboard codebase has not been initialized yet.
- **Next Steps (Milestone Sequence)**:
  - **M1: Design system and app shell**: Scaffolding Vite + React + TypeScript + Tailwind CSS, design tokens (`#7A1F2B`, `#0F172A`, severity badges), navigation, sidebar, top bar, theme toggle, and "Sample data" indicator. *[Pause for User Review]*
  - **M2: Overview page**: Summary cards (before/after), interactive before-vs-after comparison chart with Both/Before/After toggle, latest pipeline run with stage status, and "Lessons from the results" table.
  - **M3: Pipeline runs page**: Runs table (#42 passed down to #38 baseline), expandable stage details, failure gate explanations with remediation advice.
  - **M4: Findings and Fix checklist pages**: Filterable findings view (tool, severity, search, sorting) + interactive checklist grouped by priority (fix now, fix soon, backlog) with progress bar and browser persistence.
  - **M5: Stage analysis page**: Tool tabs (Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, ZAP) with gate rules, summary tiles, comparison charts, scan trends, and common mistakes/fixes.
  - **M6: Runtime policy simulator page**: Kyverno admission log + interactive simulator (signature, registry, user) evaluating ADMITTED/REJECTED via pure function with unit tests.
  - **M7: Evidence, polish, accessibility pass, and README**: Evidence audit table, WCAG AA verification, keyboard navigation, full test suite, and comprehensive Windows setup README. *[Pause for User Review]*
