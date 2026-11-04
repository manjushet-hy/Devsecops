# Development Log: DevSecOps Pipeline with Policy-as-Code

> **Student Guide & Viva Rationale:**
> This document is the single source of truth for the engineering journey, architectural decisions, and verification steps of this project.
> In engineering vivas, examiners evaluate not only *what* code exists, but *why* specific trade-offs were made, *how* vulnerabilities are detected and governed, and *how* the pipeline enforces automated guardrails without relying on manual audits.

---

## 1. Project Context and Scope

### 1.1 Project Mission
Modern software engineering demands rapid release cycles while upholding strict security and compliance standards ("shifting left"). The goal of this final-year project is to design, implement, and demonstrate an end-to-end **DevSecOps Pipeline with Policy-as-Code (PaC)**.

Instead of treating security as a gatekeeper at the end of the development lifecycle, security controls are automated throughout the Continuous Integration and Continuous Deployment (CI/CD) lifecycle. Policy-as-Code decouples compliance rules from business logic, allowing security teams and developers to define machine-readable policies (e.g., using Open Policy Agent / Rego) that automatically govern container configurations, infrastructure definitions, and deployment artifacts.

### 1.2 Core Scope & Viva Defense Pillars
1. **Application Layer**: A clean, modular sample microservice (typed, clear architecture) serving as the test subject for security analysis.
2. **Automated Security Scanning ("Shift Left")**:
   - **SAST (Static Application Security Testing)**: Identifies coding flaws, insecure function usage, and injection vectors before code runs.
   - **SCA (Software Composition Analysis)**: Scans third-party dependencies for known Common Vulnerabilities and Exposures (CVEs) and license compliance.
   - **Secret Detection**: Scans git commits and code for leaked keys, tokens, or credentials.
   - **Container & IaC Security**: Scans Dockerfiles and container images for misconfigurations and vulnerable base layers.
3. **Policy-as-Code (PaC) Enforcement**:
   - Codified guardrails written in declarative policies (e.g., OPA Rego).
   - Strict admission control: Builds or deployments fail automatically if policies (e.g., forbidding root container execution, enforcing resource limits, or rejecting packages with critical CVEs) are breached.
4. **Auditability & Reporting**:
   - Transparent, structured reporting of all findings, enabling compliance auditing and straightforward viva demonstrations.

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

---

## 3. Dependency Table

| Package | Purpose | Why Chosen Over Alternatives | Installed Version |
| :--- | :--- | :--- | :--- |
| *(None yet installed)* | Baseline repository setup | Standard Git & Markdown tools utilized initially; runtime dependencies to follow in Milestone 1 | N/A |

---

## 4. File Index

| File Path | Purpose |
| :--- | :--- |
| `.gitignore` | Prevents secrets, `.env` files, dependencies, and build outputs from being tracked by git. |
| `.env.example` | Template demonstrating expected environment variables without revealing secrets. |
| `docs/DEVELOPMENT_LOG.md` | Single source of truth: append-only development log, viva rationale, dependencies, and file index. |

---

## 5. Errors Encountered and Solutions

| ID | Issue Description | Root Cause | Solution & Verification |
| :--- | :--- | :--- | :--- |
| *ERR-000* | No errors encountered during initial repository initialization. | N/A | Git repository and baseline governance files verified clean via PowerShell git commands. |

---

## 6. Known Issues and Next Steps

- **Known Issues**:
  - No application code or CI/CD runner is configured yet.
- **Next Steps**:
  - Propose and agree on project roadmap / milestone breakdown with the student:
    - **Milestone 1**: Sample Application & Base Testing Framework (modular REST microservice with typed models, tests, linting).
    - **Milestone 2**: Secret Scanning & Pre-Commit Security Guardrails (prevent secret commits, scan git history).
    - **Milestone 3**: SAST & SCA Integration (static code vulnerability scanning & third-party dependency vulnerability analysis).
    - **Milestone 4**: Containerization & Docker Security Scanning (non-root Dockerfile, minimal base image, image vulnerability scan).
    - **Milestone 5**: Policy-as-Code Engine (Open Policy Agent / Rego policies enforcing security rules as gatekeepers).
    - **Milestone 6**: End-to-End Automated DevSecOps Pipeline Runner (cross-platform pipeline orchestrator executing all stages, reporting findings, and enforcing compliance).
