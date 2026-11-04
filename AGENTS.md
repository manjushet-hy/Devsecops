# AI Agent Guidelines & Repository Governance

This file defines the mandatory operational constraints, scope guardrails, code standards, and documentation protocols for any AI agent working on this repository. These rules persist across all sessions and tasks.

---

## 1. Project Context
- **Project**: "DevSecOps Pipeline with Policy-as-Code", a final-year engineering project on AWS. It takes an application from commit to production with a security check at every stage, and a failure at any gate stops the pipeline.
- **Pipeline Architecture & Tools**:
  - **GitHub Actions**: Orchestrates the pipeline stages and security gates.
  - **Gitleaks**: Finds secrets and credentials in git commits.
  - **SonarCloud**: Static code analysis (SAST) for bugs, code smells, and security hotspots.
  - **Checkov**: Scans IaC (Terraform, Dockerfile, and Kubernetes files) for misconfigurations.
  - **Trivy**: Scans container images for vulnerabilities; fails on critical CVEs.
  - **Cosign**: Signs validated container images pushed to Amazon ECR.
  - **Kyverno**: Kubernetes admission controller (NOT Open Policy Agent) enforcing runtime policies (rejecting unsigned images, root containers, unapproved registries).
  - **OWASP ZAP**: Dynamic Application Security Testing (DAST) on the running application.
  - **AWS Secrets Manager**: Secure credential storage.
  - **Terraform**: Infrastructure as Code for provisioning AWS resources.
- **Goal**: Before-and-after comparison on a deliberately vulnerable application measuring vulnerabilities, leaked secrets, misconfigurations, ZAP alerts, and added pipeline run time.
- **Viva Defense Goal**: Clarity beats cleverness. The student must be able to understand, explain, and defend every line in an academic viva.

---

## 2. Scope Guard (STRICT)
- Build **ONLY** the front-end security dashboard that displays the pipeline results. The application lives in the `frontend/` directory (`frontend/package.json`, `frontend/vite.config.ts`, `frontend/src/`, `frontend/.env.example`). It is NOT the intentionally vulnerable demo application (built separately later). The backend (FastAPI) is built later, so use typed static sample data behind a services layer.
- **Do NOT build**: a Node.js or any backend API, SAST or SCA tooling, OPA/Rego policies, Dockerfiles, Kubernetes files, pre-commit hooks or a pipeline runner.
- **Never replace a tool named in this brief with another**. If you think scope or tools should change, ask the user first and wait for explicit confirmation.
- **Environment**: Windows with PowerShell. Never use bash-only commands. Never commit secrets. Provide `frontend/.env.example` only. The repository root will later hold `backend/`, `app/`, `terraform/`, and `k8s/` alongside `frontend/`.

---

## 3. Security Hygiene
- No secrets in code.
- No `dangerouslySetInnerHTML`.
- No external scripts.
- Lockfile committed.
- Record the result of `npm audit` in the log.

---

## 4. Documentation Protocol (Mandatory, Every Task)
Maintain **ONE** file: `docs/DEVELOPMENT_LOG.md`. The history section is append-only. Never silently rewrite or delete earlier history entries.

Before finishing any task, add entries. Each entry has:
- ID (`DL-003`, `DL-004`, ...)
- ISO date and time
- Milestone name
- Type: `Feature`, `Design decision`, `Change`, `Fix`, `Refactor`, `Dependency`, `Config`
- What was done in plain English
- Why: reasoning, alternatives considered and rejected
- Files created or modified with a one-line purpose each
- How to verify (a PowerShell command to run or a page to open)
- Risks or follow-ups

When changing earlier work:
- Add a **NEW** entry of type `Change` that references the original ID.
- State the previous behaviour, the new behaviour, and the reason for change.

Keep these sections current in `docs/DEVELOPMENT_LOG.md`:
- Project context and scope
- Dependency table: package, purpose, why chosen, installed version
- File index: every file with its purpose
- Errors and fixes
- Known issues and next steps

Write for a student reader: explain what each part does and why it exists. Add short comments explaining WHY for non-obvious code, and one header comment per component or module stating its purpose.

---

## 5. How to Work & Milestones
- **Milestones**:
  - `M0`: Setup and log (done, corrected)
  - `M1`: Design system and app shell
  - `M2`: Overview
  - `M3`: Pipeline runs
  - `M4`: Findings and Fix checklist
  - `M5`: Stage analysis
  - `M6`: Runtime policy simulator
  - `M7`: Evidence, polish, accessibility pass and README
- **Workflow**:
  - After each milestone: run lint, type-check, tests and build; fix problems; update the log; make one Git commit with a conventional message (`feat:`, `fix:`, `docs:`, `refactor:`); then provide a short summary and state what to open to check it. Do not push.
  - **Pause for user review after M1 and again after M7**.

---

## 6. Definition of Done
- `npm install` then `npm run dev` works, and `npm run build` works.
- Lint, type-check and tests pass.
- Every milestone is in the log with reasons, alternatives and a file index.
- A README explains setup on Windows and the folder structure.

---

## 7. Frontend Design & Technical Standards
- **Stack**: React, Vite, TypeScript, Tailwind CSS, React Router, Recharts, lucide-react, Vitest with React Testing Library, ESLint, Prettier.
- **Aesthetic**: Premium SaaS security operations dashboard (Linear/Vercel/Stripe standard):
  - Collapsible light sidebar (white with subtle border, collapsible to icon rail), top bar with Command Palette (Ctrl+K), card-based layout, generous spacing.
  - Brand color: SaaS Blue (`#2563EB`, `#1D4ED8`, `#EFF6FF`). Light surfaces: page `#F8FAFC`, card `#FFFFFF`, border `#E2E8F0`, text `#0F172A`, muted `#475569`.
  - Dark surfaces: Deep blue-slate page `#0B1220`, card `#111A2E`, border `#1E2A44`, text `#E5EDF9`, muted `#A7B4CC`.
  - Font: Inter (variable) for UI and JetBrains Mono (variable) for commit hashes, file paths, code, and tabular metrics.
  - Design tokens defined in one place in `src/index.css` via `@theme` and reused.
  - KPI card pattern: label, definition tooltip, large tabular figure, change chip, mini sparkline/bar, tool provenance, and outcome chip for resolved/zero metrics. Severity badges are strictly for findings.
- **Theming**: Light and dark mode following the device setting, with a manual toggle remembered in `localStorage`.
- **Severity Signaling**: Severity levels (Critical, High, Medium, Low) must never rely on color alone; always pair color with a clear text badge or icon.
- **Motion & Accessibility**:
  - Smooth but restrained transitions, respect `prefers-reduced-motion`.
  - Responsive down to mobile phone widths.
  - WCAG AA contrast compliance, keyboard navigation, visible focus indicators, semantic HTML, and proper ARIA labels.
- **State Handling**: Every view must gracefully handle loading, empty, and error states.
- **Sample Data Indicator**: A prominent "Sample data" badge must be visible across the UI until the live FastAPI backend is connected.
- **Pure Logic Verification**: The Kyverno admission decision logic must be isolated in a pure function with comprehensive unit test coverage.
- **API & Services Layer**: All data access goes through a services layer matching the planned API: `GET /api/summary`, `/api/runs`, `/api/runs/{id}`, `/api/findings`, `/api/policy-decisions`, `/api/evidence`, and `/api/stage-analysis`. Moving to the real backend will only require changes in that layer and the `VITE_API_BASE_URL` variable. Mock mode vs real mode is selected strictly via `VITE_USE_MOCK_DATA`. In real mode, a failed request displays `ErrorState` with retry. Mock mode incorporates artificial delay for visible skeleton loaders and a documented dev test trigger.
