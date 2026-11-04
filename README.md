# DevSecOps Pipeline with Policy-as-Code — Security Operations Dashboard

Final-Year Engineering Project on AWS demonstrating end-to-end continuous security compliance from git commit to Amazon EKS production deployment using automated gates and Policy-as-Code admission enforcement.

---

## 1. Project Architecture & Pipeline Gates

This dashboard visualizes the results of an automated security pipeline orchestrating 7 distinct validation gates:

| Stage | Security Tool | Purpose & Gate Rule |
| :--- | :--- | :--- |
| **Commit Analysis** | **Gitleaks** | Fails build on any committed secrets, API keys, or private tokens. |
| **Static Code Analysis (SAST)** | **SonarCloud** | Fails on security hotspots, bugs, and maintainability quality gate violations. |
| **Infrastructure as Code (IaC)** | **Checkov** | Scans Terraform, Dockerfile, and Kubernetes manifests for misconfigurations. |
| **Container Image Scanning** | **Trivy** | Scans built container images; fails build on any `CRITICAL` severity CVE. |
| **Cryptographic Image Signing** | **Cosign** | Signs approved container images in Amazon ECR with KMS key pairs. |
| **Runtime Admission Control** | **Kyverno** | Kubernetes admission controller rejecting unsigned images, root containers, and unauthorized registries. |
| **Dynamic Testing (DAST)** | **OWASP ZAP** | Dynamic application vulnerability testing against the running staging application. |

---

## 2. Repository Structure

```
DevSecops/
├── AGENTS.md                  # Persistent AI agent governance, scope guard, and code rules
├── docs/
│   └── DEVELOPMENT_LOG.md     # Single append-only development log (viva defense audit trail)
├── frontend/                  # React + Vite + TypeScript dashboard application
│   ├── .env.example           # Client configuration template (public VITE_ variables only)
│   ├── .prettierrc            # Prettier code formatting rules
│   ├── eslint.config.js       # ESLint flat config with TypeScript, React Hooks, and a11y
│   ├── index.html             # HTML entry point with semantic attributes
│   ├── package.json           # Dependencies and npm automation scripts
│   ├── tsconfig.json          # TypeScript project references root
│   ├── tsconfig.app.json      # App TypeScript strict configuration
│   ├── tsconfig.node.json     # Node/Vite build tool TypeScript configuration
│   ├── vite.config.ts         # Vite build configuration with Tailwind v4 & Vitest setup
│   ├── public/                # Public static assets
│   └── src/
│       ├── main.tsx           # React entry point
│       ├── App.tsx            # Root routing and ThemeProvider
│       ├── index.css          # Tailwind CSS v4 base, @theme tokens, Inter & JetBrains Mono fonts
│       ├── context/           # React contexts (ThemeContext for dark/light mode)
│       ├── components/        # Reusable design system primitives and SOC layout
│       │   ├── common/        # Card, Button, SeverityBadge, StatusBadge, Skeleton, States
│       │   └── layout/        # AppShell, Sidebar, Topbar, NavItem
│       ├── pages/             # 7 Core Views (Overview, Runs, Findings, Stages, Checklist, Policy, Evidence)
│       └── test/              # Vitest test setup and test helpers
├── backend/                   # [Planned] FastAPI backend service
├── app/                       # [Planned] Intentionally vulnerable demo microservice
├── terraform/                 # [Planned] AWS infrastructure as code (EKS, ECR, Secrets Manager)
└── k8s/                       # [Planned] Kubernetes manifests and Kyverno ClusterPolicies
```

---

## 3. Windows PowerShell Setup & Local Development

### Prerequisites
- **Node.js**: v20+ or v22+ (tested on Node `v22.21.0`)
- **npm**: v10+ (tested on npm `10.9.4`)
- **PowerShell**: Windows 10/11 built-in PowerShell

### Setup Steps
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

Run all verification scripts directly from the `frontend` directory:

```powershell
# Type-checking
npm run type-check

# Linting (ESLint + a11y)
npm run lint

# Unit and Component Tests (Vitest)
npm run test

# Production Build
npm run build
```

---

## 5. Security & Viva Defense Standards
- **No Secrets in Frontend**: Every variable starting with `VITE_` is public in browser bundles. Real secrets are managed via AWS Secrets Manager.
- **Accessibility**: WCAG AA compliant contrast, keyboard navigation focus rings (`:focus-visible`), and semantic signaling (severity is never signaled by color alone).
- **Pure Logic Isolation**: Kyverno policy admission evaluation is isolated in a pure function with comprehensive unit test coverage.

