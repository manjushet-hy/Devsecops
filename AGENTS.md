# AI Agent Guidelines & Repository Governance

This file defines the mandatory operational constraints, scope guardrails, code standards, and documentation protocols for any AI agent working on this repository. These rules persist across all sessions and tasks.

---

## 1. Project Context
- **Project**: "DevSecOps Pipeline with Policy-as-Code", a final-year engineering project on AWS.
- **Pipeline Architecture & Tools**:
  - **GitHub Actions**: Orchestrates pipeline stages and security gates.
  - **Gitleaks**: Scans for leaked secrets and credentials in git commits.
  - **SonarCloud**: Static code analysis (SAST) for bugs, code smells, and security hotspots.
  - **Checkov**: Scans IaC (Terraform, Dockerfile, Kubernetes) for misconfigurations.
  - **Trivy**: Scans container images for vulnerabilities; fails on critical CVEs.
  - **Cosign**: Signs validated container images pushed to Amazon ECR.
  - **Kyverno**: Kubernetes admission controller (NOT Open Policy Agent) enforcing runtime policies (rejecting unsigned images, root containers, unapproved registries).
  - **OWASP ZAP**: Dynamic Application Security Testing (DAST) on the running application.
  - **AWS Secrets Manager**: Secure credential storage.
  - **Terraform**: Infrastructure as Code for provisioning AWS resources.
- **Viva Defense Goal**: Clarity beats cleverness. The student must be able to understand, explain, and defend every design decision, component, and line of code in an academic viva.

---

## 2. Scope Guard (STRICT)
- **Current Active Scope**: Build **ONLY** the front-end security dashboard that displays the pipeline results.
- **Strictly Prohibited (DO NOT BUILD)**:
  - Do NOT build a Node.js or any backend API (the FastAPI backend will be built separately later).
  - Do NOT build SAST or SCA scanning tools or scripts.
  - Do NOT build Open Policy Agent (OPA) / Rego policies.
  - Do NOT build Dockerfiles, Kubernetes manifests, Terraform scripts, pre-commit hooks, or a pipeline runner.
  - Do NOT build the intentionally vulnerable demo app (built separately later).
- **Tool Replacement Prohibition**: Never replace any tool named in this brief (e.g. replacing Kyverno with OPA, or Checkov with tfsec). If you believe a tool or scope change is warranted, ask the user first and wait for explicit confirmation.
- **Data Access Pattern**: The frontend must use typed static sample data behind an abstracted services layer, preparing for clean future integration with FastAPI.

---

## 3. Environment & Execution Constraints
- **Operating System & Shell**: Windows with PowerShell. Never execute bash-only commands (e.g. `export`, `cat <<EOF`, `grep`, `rm -rf`, bash pipes that fail in PowerShell).
- **Tooling**: Use npm scripts and cross-platform tools for all tasks.
- **Secrets Protection**: Never commit secrets, API keys, passwords, or `.env` files. Provide `.env.example` only. Every client variable prefixed with `VITE_` is public in the browser.

---

## 4. Documentation Protocol (Mandatory on Every Task)
Maintain **ONE** file: `docs/DEVELOPMENT_LOG.md`.
- **Append-Only History**: Never silently rewrite or delete earlier entries.
- **Entry Structure**: Each entry must include:
  - ID (`DL-001`, `DL-002`, ...), ISO timestamp, milestone name
  - Type: `Feature`, `Design decision`, `Change`, `Fix`, `Refactor`, `Dependency`, `Config`
  - What was done (plain English)
  - Why it was done (engineering rationale, alternatives considered and rejected)
  - Files created or modified (with a one-line purpose for each)
  - How to verify it (PowerShell command to run or browser view to inspect)
  - Risks, limits, or follow-ups
- **Modifying Prior Work**: If changing something built earlier, add a **NEW** entry of type `Change` referencing the original ID, stating previous behaviour, new behaviour, and reason for change.
- **Living Sections**: Continuously keep these sections up to date in `docs/DEVELOPMENT_LOG.md`:
  - Project context and scope
  - Dependency table (package, purpose, why chosen over alternatives, installed version)
  - File index (every file with its purpose)
  - Errors encountered and how each was fixed
  - Known issues and next steps
- **Reader Audience**: Explanations must be written for a student reader, explaining *why* components exist, not merely *how*.

---

## 5. Code Standards
- **Clarity & Comments**: Short comments explaining WHY for any non-obvious code. Every component or module must have a top-level header comment stating its purpose.
- **Architecture**: Small, focused components, strictly typed data, zero duplicate logic.
- **Quality Verification**: After each milestone, run lint, type-check, tests, and build, and record the exact results in the log.
- **Git Protocol**: One commit per milestone with conventional commit messages (`feat:`, `fix:`, `docs:`, `refactor:`). Never push to remote.

---

## 6. Frontend Design & Technical Standards
- **Stack**: React, Vite, TypeScript, Tailwind CSS, React Router, Recharts, lucide-react, Vitest with React Testing Library, ESLint, Prettier.
- **Aesthetic**: Modern Security Operations Center (SOC) look:
  - Left sidebar, top bar, card-based layout, generous spacing.
  - Accent color: Deep maroon `#7A1F2B`. Sidebar and text: Navy `#0F172A`.
  - Font: IBM Plex Sans with clean system fallbacks.
  - Design tokens defined in a centralized location and reused consistently.
- **Theming**: Light and dark mode following system preference, with a manual toggle stored in `localStorage`.
- **Severity Signaling**: Severity levels (Critical, High, Medium, Low) must never rely on color alone; always pair color with a clear text badge or icon.
- **Motion & Accessibility**:
  - Restrained transitions, respect `prefers-reduced-motion`.
  - Responsive down to mobile phone widths.
  - WCAG AA contrast compliance, keyboard navigation, visible focus indicators, semantic HTML, and proper ARIA labels.
- **State Handling**: Every view must gracefully handle loading, empty, and error states.
- **Sample Data Indicator**: A prominent "Sample data" badge must be visible across the UI until the live FastAPI backend is connected.
- **Pure Logic Verification**: The Kyverno admission decision logic must be isolated in a pure function with comprehensive unit test coverage.
