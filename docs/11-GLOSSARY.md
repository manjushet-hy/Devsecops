# Glossary of DevSecOps & GateRail Terms

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Last updated:** Close-Out Task Step 4  
> **Protocol:** [`13-DOCS-PROTOCOL.md`](13-DOCS-PROTOCOL.md)

---

## In one sentence
This glossary explains every security, cloud, testing, and GateRail dashboard term in plain everyday English so anyone can understand the project without guessing jargon.

---

## Who this is for
- Students preparing for an academic viva or project demonstration.
- First-time users opening the GateRail dashboard or reading `README.md`.
- Reviewers checking architecture terms, security scanner roles, and sample data labels.

---

## The simple explanation
Security projects often throw around abbreviations like **CVE**, **SAST**, **DAST**, **IaC**, **OIDC**, and **Policy-as-Code**. Think of this page as a plain-English dictionary: instead of memorizing textbook jargon, you can look up any word you see in GateRail and learn what it does in one or two short sentences.

---

## The details

### Security Scanners & Pipeline Gates
| Term | Plain-English Meaning | Role in GateRail |
| :--- | :--- | :--- |
| **Gate** | An automated pass-or-fail security checkpoint in a software build pipeline. | Stops unsafe code immediately (*fail-secure*) so bad releases never deploy. |
| **Gitleaks** | Secret scanner for git commits. | Gate 1: catches leaked passwords, API keys, and tokens in `12s`. |
| **SonarCloud** | Static Application Security Testing (SAST) tool. | Gate 2: scans source code for bugs, security hotspots, and SQL injection (`45s`). |
| **Checkov** | Infrastructure-as-Code (IaC) scanner. | Gate 2: checks Terraform, Dockerfiles, and Kubernetes YAML against security rules (`20s`). |
| **Trivy** | Container and dependency vulnerability scanner. | Gate 3: blocks builds if any `CRITICAL` known CVE exists in the container image (`100s`). |
| **Cosign** | Sigstore container signing tool. | Gate 4: attaches a tamper-proof **keyless OIDC signature** (`Fulcio` + `Rekor`) to verified images (`22s`). |
| **Kyverno** | Kubernetes-native **Policy-as-Code** admission controller. | Gate 5: verifies Cosign signatures and rejects root (`UID 0`) or privileged pods before startup (`4s`). |
| **OWASP ZAP** | Dynamic Application Security Testing (DAST) scanner. | Gate 6: tests the live staging web app for HTTP header flaws and runtime vulnerabilities (`190s`). |

### Cloud, Signing & Vulnerability Terms
| Term | Plain-English Meaning | Context in Project |
| :--- | :--- | :--- |
| **CVE** | *Common Vulnerabilities and Exposures* — a unique public ID for a known security flaw (like `CVE-2021-44228`). | Stored locally in the NIST NVD SQLite database and shown in Findings. |
| **CVSS** | *Common Vulnerability Scoring System* — a 0.0 to 10.0 danger score (`9.0–10.0` is Critical). | Displayed inside the live NVD Intelligence modal (`v3.1` prioritized). |
| **CISA KEV** | *Known Exploited Vulnerabilities* catalog — flaws hackers are actively using right now. | Triggers a red warning banner inside GateRail's CVE modal. |
| **CWE** | *Common Weakness Enumeration* — the underlying coding mistake category (e.g., `CWE-502` deserialization). | Helps explain *why* a CVE happened. |
| **Keyless Cosign (GitHub OIDC)** | Signing images using temporary cryptographic identity tokens from GitHub Actions (`Fulcio` CA + `Rekor` transparency log) instead of managing long-lived keys. | Used in GateRail Stage 4 & simulated in Kyverno (no AWS KMS keys needed). |
| **Amazon ECR** | Private AWS container image registry where verified Docker images live. | Approved registry pattern (`*.dkr.ecr.*.amazonaws.com`) enforced by Kyverno. |
| **Amazon EKS** | Managed AWS Kubernetes service where containers run in production. | Target runtime cluster (cloud infrastructure marked **Not built yet**). |
| **AWS Secrets Manager** | Encrypted vault for runtime database passwords and secrets. | Replaces hardcoded `.env` credentials in architecture design (**Not built yet**). |
| **Terraform** | Tool that defines cloud servers, networks, and registries in versioned code files. | Cloud provisioning scope (**Not built yet**). |

### Engineering & Testing Terms
| Term | Plain-English Meaning | Where Verified |
| :--- | :--- | :--- |
| **Fail-Secure** | Stopping work automatically when a check fails or errors out instead of letting unsafe things pass. | Demonstrated by Run `#41` halting at Trivy in Gate Rail and API `ApiError` behavior. |
| **Contract Drift** | When frontend sample numbers silently disagree with backend API sample numbers. | Guarded automatically by `backend/tests/test_contract_drift.py`. |
| **WCAG 2.1 AA** | Web Content Accessibility Guidelines — global rules ensuring readable contrast, keyboard navigation, and screen reader labels. | Verified by `@axe-core/playwright` (`42` scans, `0` violations) and `contrast.test.ts`. |
| **V8 Coverage** | Automated line, branch, function, and statement test coverage measurement built into Vitest (`@vitest/coverage-v8`). | Run via `npm run test:coverage` in `frontend/`. |

---

## How to check it yourself
Look up any live CVE record referenced in the Findings page (`CVE-2021-44228`) using the backend CLI from the repository root:
```powershell
$env:PYTHONPATH = "backend"
.\backend\.venv\Scripts\python.exe -m app.nvd lookup CVE-2021-44228
```

---

## Key terms
`Fail-Secure`, `CVE`, `CVSS`, `CISA KEV`, `Keyless OIDC`, `Policy-as-Code`, `SAST`, `DAST`, `IaC`, `Contract Drift`.

---

## Where to go next
- Open [`12-USER-GUIDE.md`](12-USER-GUIDE.md) for a screen-by-screen walkthrough of how to click through GateRail.
- Open [`../README.md`](../README.md) for complete setup commands and folder roles.

