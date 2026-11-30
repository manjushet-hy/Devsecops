# AI Agent Guidelines & Repository Governance

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M1 (Docs Migration), commit pending

This file defines the mandatory operational constraints, scope guardrails, code standards, and documentation protocols for any AI agent working on this repository. These rules persist across all sessions and tasks.

---

## 1. Project Context
- **Project**: "DevSecOps Pipeline with Policy-as-Code", a final-year engineering project on AWS. It takes an application from commit to production with a security check at every stage, and a failure at any gate stops the pipeline.
- **Product Name**: **GateRail** (subtitle: *DevSecOps Policy-as-Code*). Replaces earlier working titles. The academic viva defense title remains *DevSecOps Pipeline with Policy-as-Code*.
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
- Record the result of `npm audit` in `docs/08-DEPENDENCIES.md`.

---

## 4. Documentation Protocol & Update Matrix (Mandatory, Every Task)
All documentation lives in `docs/` with single-purpose files.

### Update Matrix (Check before finishing ANY task):
| Event | Document to Update |
|---|---|
| Any task completed | [`docs/07-DEVELOPMENT-LOG.md`](file:///d:/DevSecops/docs/07-DEVELOPMENT-LOG.md) (new append-only entry `DL-xxx`) |
| File created, moved or deleted | [`docs/05-FOLDER-STRUCTURE.md`](file:///d:/DevSecops/docs/05-FOLDER-STRUCTURE.md) |
| Component, hook, service or function added or changed | [`docs/06-CODE-EXPLANATION.md`](file:///d:/DevSecops/docs/06-CODE-EXPLANATION.md) |
| Package added, removed or upgraded | [`docs/08-DEPENDENCIES.md`](file:///d:/DevSecops/docs/08-DEPENDENCIES.md) |
| Architecture, API or data flow changed | [`docs/03-SYSTEM-ARCHITECTURE.md`](file:///d:/DevSecops/docs/03-SYSTEM-ARCHITECTURE.md) |
| Token, component style or interaction changed | [`docs/04-DESIGN-SYSTEM.md`](file:///d:/DevSecops/docs/04-DESIGN-SYSTEM.md) |
| Mock data added or replaced by real data | [`docs/09-MOCK-DATA-REGISTER.md`](file:///d:/DevSecops/docs/09-MOCK-DATA-REGISTER.md) |
| Tests added, modified or executed | [`docs/10-TEST-CASES-AND-RESULTS.md`](file:///d:/DevSecops/docs/10-TEST-CASES-AND-RESULTS.md) |
| Scope or rules changed (only with explicit approval) | [`docs/01-AGENT-INSTRUCTIONS.md`](file:///d:/DevSecops/docs/01-AGENT-INSTRUCTIONS.md), [`docs/02-PROJECT-BRIEF.md`](file:///d:/DevSecops/docs/02-PROJECT-BRIEF.md) |
| A document is added or moved | [`docs/00-INDEX.md`](file:///d:/DevSecops/docs/00-INDEX.md) |

### Milestone Review Pack:
At the end of every milestone, create `docs/review/M{n}-review.md` (150 lines maximum):
- Goal of the milestone
- Git commit hash
- Files changed with a one-line purpose each
- Key decisions made and deviations from plan
- Verification output summary (type-check, lint, tests, build)
- npm audit summary
- Known uncertainties or viva discussion points (no raw source code).

---

## 5. How to Work & Milestones
- **Milestones**:
  - `M0`: Setup and log (done, corrected)
  - `M1`: Design system, app shell, and GateRail product design
  - `M2`: Overview page (KPI cards, Quick-links, Gate Rail, Before/After Scrubber, tool rings)
  - `M3`: Pipeline runs page
  - `M4`: Findings and Fix checklist pages
  - `M5`: Stage analysis page
  - `M6`: Runtime policy simulator page
  - `M7`: Evidence, polish, accessibility pass, and final README
- **Workflow**:
  - After each milestone: run lint, type-check, tests, and build; fix problems; update all relevant docs; make one Git commit with conventional message (`feat:`, `fix:`, `docs:`, `refactor:`); provide summary.
  - **Pause for user review after M1 and again after M7**.

---

## 6. Definition of Done
- `npm install` then `npm run dev` works, and `npm run build` works cleanly.
- Lint (`npm run lint`), type-check (`npm run type-check`), and tests (`npm run test`) pass with 0 errors.
- Every change is tracked in `docs/07-DEVELOPMENT-LOG.md` and related docs files.
- README explains setup on Windows PowerShell and repository architecture.

