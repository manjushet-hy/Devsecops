# GateRail User Guide

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Last updated:** Close-Out Task Step 4  
> **Protocol:** [`13-DOCS-PROTOCOL.md`](13-DOCS-PROTOCOL.md)

---

## In one sentence
This guide walks any user step-by-step through starting GateRail, exploring all 7 dashboard pages, testing the interactive simulators, and inspecting real vulnerability data.

---

## Who this is for
- Students presenting GateRail during a live demo or academic viva.
- Reviewers or new team members opening the app for the first time.
- Testers checking loading states, error recovery, dark mode, and keyboard shortcuts.

---

## The simple explanation
Once GateRail is open in your web browser (`http://localhost:5173`), you have a left navigation sidebar to move between 7 views, a top bar for quick search (`Ctrl+K`) and dark/light theme switching, and interactive tools on almost every page. By default, GateRail uses sample pipeline data so it works immediately; switching one flag connects it to the live FastAPI server and real NIST CVE database.

---

## The details

### 1. Navigation & Global Shortcuts
- **Sidebar Navigation**: Click any link in the left sidebar (`Overview`, `Pipeline Runs`, `Findings`, `Fix Checklist`, `Stage Analysis`, `Runtime Policy`, `Evidence`) or navigate purely with `Tab` and `Enter`. Use the collapse toggle button at the bottom/top of the sidebar to shrink it to icons; your choice is remembered after page reload.
- **Light & Dark Mode**: Click the sun/moon button in the top right bar. Your choice is saved automatically across browser reloads.
- **Quick Search (`Ctrl+K`)**: Press `Ctrl+K` (or click the search bar) from any screen to jump directly to any page or action, filter by typing, press `Enter` to open, or press `Escape` to close and return keyboard focus cleanly.
- **Alerts Bell**: Click the bell icon in the top bar to see failed pipeline gate alerts (`Run 41`, `Run 40`, `Run 39`).

### 2. Walkthrough of All 7 Screens
1. **Overview (`/`)**:
   - Check the **4 KPI cards** (`Critical CVEs: 0`, `Leaked Secrets: 0`, `Misconfigurations: 3`, `Pipeline Duration: 7m 05s / +6m 33s overhead`).
   - Inside **Pipeline Gate Rail**, click Run `#42` and press **Replay** to watch all 6 stages pass, then click Run `#41` and press **Replay** to watch it stop fail-securely at Stage 3 (**Trivy**).
   - Drag the **Before & After** slider from `0%` (`0 of 55`) to `100%` (`52 of 55`) to see every vulnerability category drop in real time.
2. **Pipeline Runs (`/runs`)**:
   - Filter executions (`All`, `Passed`, `Failed`) or search by commit/branch, and expand any row to inspect which of the 6 stages passed, failed, or aborted.
3. **Findings (`/findings`)**:
   - Filter vulnerabilities by scanner pill (`Trivy`, `Gitleaks`, `Checkov`, `SonarCloud`, `OWASP ZAP`), severity dropdown, or search input.
   - Click **Inspect NVD Record** on a CVE card (such as `CVE-2021-44228`) when running against the live backend to view live NIST CVSS scores, CWE tags, and CISA KEV warnings.
4. **Fix Checklist (`/checklist`)**:
   - Check off prioritized `P0`, `P1`, and `P2` tasks to watch the completion progress bar update, toggle **Show Open Only**, or click **Reset to Defaults**.
5. **Stage Analysis (`/stages`)**:
   - Switch between all 7 security tool tabs (`Gitleaks`, `SonarCloud`, `Checkov`, `Trivy`, `Cosign`, `Kyverno`, `OWASP ZAP`) using mouse clicks or `ArrowLeft`/`ArrowRight` keys to review gate rules and developer prevention advice.
6. **Runtime Policy (`/policy`)**:
   - Pick an attack preset (`Unsigned Image`, `Public Docker Hub`, `Root Container`, `Privileged Pod`, `Hardened Release`) or toggle the switches manually to watch **Kyverno** instantaneously return `ADMITTED` or `REJECTED`, inspect generated Pod YAML, and filter the Cluster Admission Log.
7. **Evidence (`/evidence`)**:
   - Browse the 7 sample pipeline reports (**Cosign signature**, **Trivy report (JSON)**, **Checkov report**, **ZAP report**, **Kyverno policy report**, **Gitleaks report**, **SonarCloud quality-gate status**). All SHA-256 digests and downloads (`sample-*`) are explicitly marked as sample preview data. Click **Inspect** to view or copy payloads.

### 3. Special Testing Query Flags
- Add `?simulate=loading` to any route URL (for example `http://localhost:5173/?simulate=loading`) to preview loading skeleton placeholders.
- Add `?simulate=error` to inspect error recovery UI, then click **Retry Request** to recover back to live content.

---

## How to check it yourself
Start both servers (or standalone frontend) using the steps in [`../README.md`](../README.md), open `http://localhost:5173`, press `Ctrl+K`, type `Evidence`, press `Enter`, and click **Inspect** on `trivy-cve-report.json`.

---

## Key terms
`Sidebar Collapse`, `Command Palette (Ctrl+K)`, `Gate Rail Replay`, `Before/After Scrubber`, `Kyverno Simulator`, `Sample SHA-256`, `?simulate=loading`, `?simulate=error`.

---

## Where to go next
- Check unfamiliar security words in [`11-GLOSSARY.md`](11-GLOSSARY.md).
- Read setup and verification commands in [`../README.md`](../README.md).
- Inspect test results in [`10-TEST-CASES-AND-RESULTS.md`](10-TEST-CASES-AND-RESULTS.md).

