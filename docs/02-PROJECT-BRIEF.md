# Project Brief: GateRail · DevSecOps Policy-as-Code

> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Target Cloud Environment:** Amazon Web Services (AWS)  
> **Last updated:** Milestone M1 (Docs Migration), commit pending

---

## 1. Project Mission & Academic Context
"DevSecOps Pipeline with Policy-as-Code" is a final-year engineering project demonstrating end-to-end continuous security compliance on AWS. The project takes an application from commit to production with an automated security check at every stage, where a failure at any gate immediately stops the pipeline ("fail-secure").

The commercial product name for the security operations dashboard is **GateRail** (subtitle: *DevSecOps Policy-as-Code*).

### Academic Viva Defense Goal:
Clarity beats cleverness. The student must be able to explain, defend, and demonstrate every component, design choice, and policy rule in an academic viva:
1. Why each security tool was selected over alternatives.
2. How automated security gates prevent vulnerable artifacts from reaching production.
3. How Policy-as-Code (Kyverno) enforces runtime admission control without relying on manual checks.
4. The exact security delta measured between baseline (uncontrolled) and remediated (pipeline-controlled) states.
5. The measured trade-off: security assurance vs. added pipeline execution time (+6m 33s).

---

## 2. Pipeline Architecture & Security Toolchain

| Stage | Tool | Category | Gate Rule & Enforcement Rationale |
| :--- | :--- | :--- | :--- |
| **Commit Analysis** | **Gitleaks** | Secret Detection | Scans git commits and history; immediately halts pipeline on any exposed API keys, private tokens, or credentials. |
| **Static Code Analysis** | **SonarCloud** | SAST | Scans application source code for bugs, code smells, and security hotspots; fails if SonarCloud Quality Gate fails. |
| **IaC Scanning** | **Checkov** | Infrastructure as Code | Scans Terraform, Dockerfiles, and Kubernetes manifests for CIS benchmark violations and misconfigurations. |
| **Container Image Scanning** | **Trivy** | Container Vulnerability (CVE) | Scans built container images for OS and package vulnerabilities; build strictly fails on any `CRITICAL` severity CVE. |
| **Image Signing** | **Cosign** | Supply Chain Security | Signs validated container images pushed to Amazon ECR using keyless Sigstore Cosign via GitHub OIDC (Fulcio/Rekor). |
| **Admission Control** | **Kyverno** | Runtime Policy-as-Code | Kubernetes admission controller deployed on Amazon EKS that rejects unsigned images, root containers, and unapproved registries at admission time. |
| **Dynamic Testing** | **OWASP ZAP** | DAST | Scans running application endpoints in staging for OWASP Top 10 web vulnerabilities. |
| **Credential Management** | **AWS Secrets Manager** | Secret Store | Securely stores application database credentials and encryption keys; zero plaintext secrets in code or git. |
| **Cloud Infrastructure** | **Terraform** | Cloud IaC | Provisions AWS VPC, Amazon EKS cluster, Amazon ECR repository, and IAM roles. |

---

## 3. Scope Guard (Strict Project Boundaries)
- **In Scope (Current Phase)**: Build **ONLY** the front-end security dashboard (**GateRail**) that displays the pipeline results. The application lives in `frontend/` (`frontend/package.json`, `frontend/vite.config.ts`, `frontend/src/`, `frontend/.env.example`).
- **Deferred to Later Milestones**:
  - `backend/`: FastAPI REST backend service.
  - `app/`: Intentionally vulnerable demo microservice.
  - `terraform/`: AWS cloud provisioning scripts.
  - `k8s/`: Kubernetes manifests and Kyverno `ClusterPolicy` declarations.
- **Explicitly Out of Scope**: Building custom Node.js backend APIs, standalone SAST/SCA scanning scripts, Open Policy Agent (OPA/Rego) policies, pre-commit hook runners, or a custom pipeline engine.
- **Tool Integrity Rule**: The tools named in this brief must NEVER be replaced with alternative tools without explicit prior authorization.

---

## 4. The 7 Application Views

1. **Overview (`/`)**: Main GateRail operations center featuring 4 gradient KPI cards, quick-link navigation cards, the interactive Gate Rail track with replay simulation, the Before/After Scrubber, tool remediation progress rings, and recent pipeline executions.
2. **Pipeline Runs (`/runs`)**: History of pipeline executions (#42 down to #38 baseline), run duration trends, and expandable gate-by-gate stage execution breakdowns with remediation advice for failed gates.
3. **Findings (`/findings`)**: Searchable, filterable security findings catalog across all tools with severity badges (Critical, High, Medium, Low), "why it matters" explanations, and developer fix guidance.
4. **Stage Analysis (`/stages`)**: Tool-by-tool deep dives (Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, ZAP) with gate rules, before/after trend charts, and common developer mistake callouts.
5. **Fix Checklist (`/checklist`)**: Prioritized developer remediation checklist (Fix Now, Fix Soon, Backlog) with interactive completion checkboxes and local progress persistence.
6. **Runtime Policy (`/policy`)**: Kyverno admission policy simulator and cluster admission decision log demonstrating rejection of unsigned images and root containers.
| **Evidence (`/evidence`)**: Audit-ready compliance evidence repository with download/export capabilities for sample pipeline reports (Gitleaks report, Checkov report, Trivy report (JSON), ZAP report, SonarCloud quality-gate status, Cosign signature, Kyverno policy report).

---

## 5. Standardized Metric Deltas (Consistent Across All Views)
To guarantee rigorous consistency across the dashboard, all views utilize the exact same verified security metrics:

- **Critical CVEs (Trivy)**: Baseline 12 ➔ Remediated 0 (100% eliminated)
- **Leaked Secrets (Gitleaks)**: Baseline 4 ➔ Remediated 0 (100% eliminated)
- **Misconfigurations (Checkov)**: Baseline 31 ➔ Remediated 3 (90.3% eliminated)
- **ZAP High Alerts (OWASP ZAP)**: Baseline 5 ➔ Remediated 0 (100% eliminated)
- **Unsigned Images Admitted (Kyverno)**: Baseline 3 ➔ Remediated 0 (100% eliminated)
- **Total Tracked Issues**: 55 Baseline ➔ 3 Remediated (**52 eliminated**)
- **Baseline Execution Time**: 32 seconds
- **Added Pipeline Gate Time**: +6m 33s (+393 seconds total: Gitleaks 12s, SonarCloud + Checkov 65s, Docker + Trivy 100s, Cosign + ECR 22s, Kyverno 4s, ZAP 190s)
- **Total Run #42 Duration**: 7m 05s (425s)

