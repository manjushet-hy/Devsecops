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
| `.env.example` | Template demonstrating expected Vite environment variables without exposing secrets. |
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
- **Next Steps**:
  - Scaffold React + Vite + TypeScript frontend with Tailwind CSS.
  - Set up design tokens (accent `#7A1F2B`, navy `#0F172A`, severity tokens, typography, dark/light theme).
  - Implement typed domain models (`Run`, `Stage`, `Finding`, `PolicyDecision`, `EvidenceItem`, `MetricSummary`) and the services layer with realistic mock data.
  - Build the 7 core dashboard views (Overview, Pipeline Runs, Findings, Stage Analysis, Fix Checklist, Runtime Policy simulator, Evidence).
  - Add comprehensive unit tests (including pure function tests for the Kyverno admission simulator).
