# Code Architecture & Viva Defense Reference

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M1 (Docs Migration), commit pending

This document provides a technical walkthrough for each frontend component, hook, and module in GateRail, designed specifically to help the student explain and defend the implementation during an academic viva defense.

---

## 1. `GateRail.tsx` (Signature Interaction 1: Pipeline Gate Rail)
- **Purpose**: Simulates the execution of the 6-stage DevSecOps pipeline, showing how artifacts move through automated security gates and how failures stop the pipeline ("fail-secure").
- **Where Used**: `OverviewPage.tsx`.
- **Inputs (Props)**:
  - `onRunChange?: (run: PipelineRun) => void` (optional callback notifying parent of run selection).
- **Data Source**: `src/data/missionControlData.ts` (`GATE_STAGES`, `PIPELINE_RUNS`, `BASELINE_RUN_SECONDS`).
- **How It Works**:
  1. On mount or run selection, initializes the 6 nodes to `idle` state and resets the moving glowing packet to stage 0 (0%).
  2. Sequential animation loop advances through each gate sequentially (duration scaled by stage seconds or step interval).
  3. Updates node state to `running`, moves glowing packet, and accumulates elapsed execution seconds to the 32s baseline.
  4. If the run failed at a specific stage (e.g. Run #41 failed at Trivy, stage index 2), marks that node as `failed` (red ✕), sets packet to `failed`, sets subsequent nodes to `skipped` (opacity 40%), and outputs a plain-English explanation.
  5. If run passed (Run #42), marks all 6 nodes as `passed` (green ✓) and outputs admission confirmation.
- **Why Built This Way**:
  - *Engineering rationale*: Visualizing the sequential fail-secure gate execution makes it immediately clear to viva examiners why automated gates prevent insecure releases.
  - *Alternatives considered & rejected*: A static SVG graphic or status table. Rejected because static tables fail to demonstrate the dynamic time accumulation and halting behavior of CI/CD gates.
- **Accessibility Notes**:
  - Entire rail wrapped in `<section aria-label="Pipeline Gate Rail">`.
  - Replay button has explicit focus rings and `aria-label`.
  - Run switcher chips use semantic `<button type="button" aria-pressed={...}>`.
  - Respects `prefers-reduced-motion` by immediately rendering final gate outcomes without sequential delay.
- **Tests**: `src/components/mission-control/__tests__/GateRail.test.tsx` (5 tests covering rendering, node states, duration accumulation, failure halting, and baseline skipping).
- **Viva Defense Question & Answer**:
  - *Question*: "Why does your pipeline add +6m 33s to build execution, and how do you justify that overhead to a DevOps team?"
  - *Answer*: "The baseline build without security checks takes only 32 seconds, but releases 12 critical CVEs and 4 plaintext secrets into production. The 6-minute security checks (primarily Trivy container scanning and OWASP ZAP dynamic testing) automate compliance, eliminating 52 vulnerabilities before deployment and saving hundreds of hours of post-breach incident response."

---

## 2. `BeforeAfterScrubber.tsx` (Signature Interaction 2: Morphing Metric Scrubber)
- **Purpose**: Provides an interactive slider that dynamically interpolates between baseline (unsecured) and remediated (pipeline-controlled) security metrics.
- **Where Used**: `OverviewPage.tsx`.
- **Inputs (Props)**:
  - `initialProgress?: number` (starting slider position between 0 and 1, defaults to 0 with glide animation).
  - `onProgressChange?: (progress: number, eliminated: number, total: number) => void`.
- **Data Source**: `src/data/missionControlData.ts` (`TRACKED_METRICS`).
- **How It Works**:
  1. Renders an accessible `<input type="range" min="0" max="100" />`.
  2. Dynamically calculates interpolated values for each of the 5 tracked metrics: `current = Math.round(before - (before - after) * (val / 100))`.
  3. Dynamically derives the hero headline: `X of 55 tracked issues eliminated` (reaching 52 at 100%).
  4. Animates horizontal progress bars for each metric using CSS transitions.
- **Why Built This Way**:
  - *Engineering rationale*: Demonstrates progressive remediation and allows examiners to inspect the before-and-after delta across every tool simultaneously.
  - *Alternatives considered & rejected*: Two separate side-by-side static cards. Rejected because interactive scrubbing engages the user and highlights the exact contribution of each security tool.
- **Accessibility Notes**:
  - Slider input has explicit `aria-label`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow`, and descriptive `aria-valuetext`.
  - Includes a visually hidden semantic HTML `<table>` (`.sr-only`) containing all 5 metrics, tools, baseline, and remediated values for screen reader users.
- **Tests**: `src/components/mission-control/__tests__/BeforeAfterScrubber.test.tsx` (4 tests covering headline derivation, 50% intermediate position, and table rendering).
- **Viva Defense Question & Answer**:
  - *Question*: "Why are 3 misconfigurations still present in the remediated after state instead of 0?"
  - *Answer*: "Checkov initially detected 31 misconfigurations. 28 were remediated by hardening Terraform configurations and Kubernetes manifests. The remaining 3 represent documented, low-risk operational exceptions (e.g. read-only filesystem waivers for specific logging sidecars) configured as accepted risks, demonstrating real-world policy governance rather than unrealistic zero-tolerance."

---

## 3. `safeStorage.ts` (Defensive Storage Utility)
- **Purpose**: Provides a crash-proof abstraction over browser `localStorage`.
- **Where Used**: `ThemeContext.tsx`, `Sidebar.tsx`, and throughout the app.
- **Inputs**: `key: string`, `value: string`.
- **How It Works**:
  1. Wraps all `window.localStorage` calls in `try/catch` blocks.
  2. In privacy-restricted browsing modes (e.g. sandboxed iframes, Safari Private Browsing) where `localStorage` throws a `SecurityError` or `QuotaExceededError`, gracefully falls back to an internal in-memory JavaScript `Map`.
- **Why Built This Way**:
  - *Engineering rationale*: Direct unhandled `localStorage` access can cause full white-screen crashes on mounting. Enterprise environments often block local storage via browser policies.
- **Viva Defense Question & Answer**:
  - *Question*: "What happens if a user opens the dashboard in an environment where browser cookies and local storage are blocked?"
  - *Answer*: "The dashboard utilizes `safeStorage`, which catches browser storage exceptions and transparently switches to an in-memory dictionary. The user experiences full functionality for the active session without application crashes."

---

## 4. `ThemeContext.tsx` (Theme State Provider)
- **Purpose**: Manages dark and light mode switching, detects system color scheme preference, and synchronizes the root `<html>` class.
- **Where Used**: Wraps root application in `App.tsx`; consumed by theme toggle button in `Topbar.tsx`.
- **How It Works**:
  1. Initializes theme from `safeStorage`. If no preference is stored, evaluates `window.matchMedia('(prefers-color-scheme: dark)')`.
  2. On theme change, toggles the `dark` class on `document.documentElement` and persists preference in storage.
  3. Listens for OS system theme changes using `mediaQuery.addEventListener` (with legacy `addListener` fallback and try/catch guard).
- **Viva Defense Question & Answer**:
  - *Question*: "How does dark mode work under Tailwind CSS v4 in this project?"
  - *Answer*: "Tailwind v4 utilizes the `dark` selector token mapped to root CSS custom properties. When `ThemeContext` toggles the `dark` class on the `<html>` element, all semantic CSS variables (`--bg`, `--cd`, `--bd`, `--tx`, `--mu`) update automatically without inline style overrides."

---

## 5. `KpiCard.tsx` (Standardized Metric KPI Component)
- **Purpose**: Displays high-level security metrics with gradient styling, tabular count-up figures, tool provenance, and baseline comparison.
- **Where Used**: `OverviewPage.tsx`, `PipelineRunsPage.tsx`, and future metric pages.
- **Inputs (Props)**:
  - `label`: Metric title.
  - `value`: Numerical or string metric figure.
  - `previousValue`: Baseline comparison value.
  - `tool`: Security tool name (e.g. "Trivy", "Checkov").
  - `gradient`: Semantic color variant (`blue`, `emerald`, `cyan`, `orange-red`).
  - `definitionTooltip`: Educational explanation for examiners.
- **Accessibility Notes**:
  - Tooltips accessible via keyboard focus and hover.
  - Uses `.tabular-nums` ensuring fixed-width character rendering to prevent visual jitter.
