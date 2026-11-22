# GateRail Design System & Component Guidelines

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Aesthetic:** Polished Commercial Admin/DevSecOps Dashboard (Linear/Vercel/Stripe standard)  
> **Last updated:** Milestone M1 Clean-up, self-contained specification

---

## 1. Visual Philosophy & Design Principles
GateRail transforms complex technical DevSecOps data into a self-explanatory, mission-critical operations center:
1. **Pipeline as Hero**: Pipeline execution, gate decisions, duration accumulation, and security deltas are front and center.
2. **Immediate Comprehensibility**: A first-time user, operator, or academic examiner must understand any screen within seconds without a manual.
3. **Clarity Over Cleverness**: Explicit tool provenance, plain-English takeaway captions, and multi-modal severity signaling (color is never the only signal).
4. **Deliberate Dark Mode**: Deep blue-slate surfaces with intentional contrast, not a naive CSS color inversion.

---

## 2. Color Palette & Design Tokens

### Surface & Border Tokens
| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` (Page Background) | `#F8FAFC` (Slate 50) | `#0B1220` (Deep Blue-Slate) | Main application canvas |
| `--cd` (Card Surface) | `#FFFFFF` (Pure White) | `#111A2E` (Layered Blue-Slate) | Cards, modals, sidebars |
| `--bd` (Border) | `#E2E8F0` (Slate 200) | `#1E2A44` (Slate 800) | Subtle structural boundaries |
| `--tx` (Primary Text) | `#0F172A` (Slate 900) | `#E5EDF9` (Slate 100) | Headings, primary figures, labels |
| `--mu` (Muted Text) | `#475569` (Slate 600) | `#94A3B8` (Slate 400) | Descriptions, subtitles, tooltips |

### Brand & Semantic Colors
- **Brand Primary**: SaaS Blue (`#2563EB` brand-600, `#1D4ED8` brand-700, `#EFF6FF` brand-50)
- **Gradient Accents**: Blue-Indigo (`#2563EB` to `#6366F1`)
- **Semantic Outcomes**:
  - Indigo / Violet: Overall status or neutral metric
  - Emerald (`#16A34A` / `#059669`): Passed gate or resolved metric
  - Cyan (`#0284C7` / `#0369A1`): Pipeline duration or throughput
  - Orange / Amber (`#D97706` / `#C2410C`): Warnings or misconfigurations
  - Red (`#DC2626` / `#B91C1C`): Critical vulnerabilities, build blocks, secrets

---

## 3. WCAG AA Contrast Audit & Gradient Ratios

Every text and surface pairing must satisfy WCAG 2.1 AA requirements:
- **Normal body text (< 18pt)**: $\ge 4.5:1$
- **Large bold text ($\ge 18pt$ bold or $\ge 24pt$ normal)**: $\ge 3.0:1$
- **UI boundaries and focus indicators**: $\ge 3.0:1$

All measured text and background pairs meet WCAG 2.1 AA contrast. Automated verification is enforced by unit tests in `src/utils/__tests__/contrast.test.ts` computing exact W3C relative luminance values without manual estimation.

### Measured Contrast Ratio Table (Automated Script Output)

| Element / Color Pairing | Foreground Hex | Background Hex | Measured Ratio | WCAG AA Status |
| :--- | :--- | :--- | :--- | :--- |
| **Light Page Text (Normal)** | `#0F172A` | `#F8FAFC` | **17.06 : 1** | PASS (AAA) |
| **Light Card Text (Primary)** | `#0F172A` | `#FFFFFF` | **17.85 : 1** | PASS (AAA) |
| **Light Card Muted Text** | `#475569` | `#FFFFFF` | **7.58 : 1** | PASS (AAA) |
| **Light Brand Active Pill Text** | `#1D4ED8` | `#EFF6FF` | **6.16 : 1** | PASS (AA) |
| **White Text on Blue Gradient (Start Stop)** | `#FFFFFF` | `#2563EB` | **5.17 : 1** | PASS (AA) |
| **White Text on Blue Gradient (Middle Stop)** | `#FFFFFF` | `#1D4ED8` | **6.70 : 1** | PASS (AA) |
| **White Text on Blue Gradient (End Stop)** | `#FFFFFF` | `#3730A3` | **9.93 : 1** | PASS (AAA) |
| **White Text on Emerald Gradient (Start Stop)** | `#FFFFFF` | `#047857` | **5.48 : 1** | PASS (AA) |
| **White Text on Emerald Gradient (Middle Stop)** | `#FFFFFF` | `#115E59` | **7.58 : 1** | PASS (AAA) |
| **White Text on Emerald Gradient (End Stop)** | `#FFFFFF` | `#064E3B` | **9.72 : 1** | PASS (AAA) |
| **White Text on Cyan Gradient (Start Stop)** | `#FFFFFF` | `#0369A1` | **5.93 : 1** | PASS (AA) |
| **White Text on Cyan Gradient (Middle Stop)** | `#FFFFFF` | `#155E75` | **7.27 : 1** | PASS (AAA) |
| **White Text on Cyan Gradient (End Stop)** | `#FFFFFF` | `#1E3A8A` | **10.36 : 1** | PASS (AAA) |
| **White Text on Orange-Red Gradient (Start Stop)** | `#FFFFFF` | `#BE123C` | **6.29 : 1** | PASS (AA) |
| **White Text on Orange-Red Gradient (Middle Stop)** | `#FFFFFF` | `#991B1B` | **8.31 : 1** | PASS (AAA) |
| **White Text on Orange-Red Gradient (End Stop)** | `#FFFFFF` | `#4C0519` | **15.64 : 1** | PASS (AAA) |
| **White Text on Amber Gradient (Start Stop)** | `#FFFFFF` | `#B45309` | **5.02 : 1** | PASS (AA) |
| **White Text on Amber Gradient (Middle Stop)** | `#FFFFFF` | `#9A3412` | **7.31 : 1** | PASS (AAA) |
| **White Text on Amber Gradient (End Stop)** | `#FFFFFF` | `#78350F` | **9.07 : 1** | PASS (AAA) |
| **Dark Page Text (Normal)** | `#E5EDF9` | `#0B1220` | **15.88 : 1** | PASS (AAA) |
| **Dark Card Text (Primary)** | `#E5EDF9` | `#111A2E` | **14.71 : 1** | PASS (AAA) |
| **Dark Card Muted Text** | `#94A3B8` | `#111A2E` | **6.76 : 1** | PASS (AA) |
| **UI Focus Ring (Light)** | `#2563EB` | `#FFFFFF` | **5.17 : 1** | PASS (AAA) |
| **UI Focus Ring (Dark)** | `#60A5FA` | `#111A2E` | **6.82 : 1** | PASS (AAA) |

> [!NOTE]
> All gradients utilize darkened stops (e.g., emerald-700, sky-700, amber-700, rose-700) to guarantee that every gradient stop remains strictly above 4.5:1 for white text, verified by unit test calculations.

---

## 4. Typography Standards
- **UI Elements & Prose**: Self-hosted Inter variable font (`@fontsource-variable/inter`).
- **Code, Hashes, & Tabular Figures**: Self-hosted JetBrains Mono variable font (`@fontsource-variable/jetbrains-mono`).
- **Tabular Numbers**: Applied via CSS `font-variant-numeric: tabular-nums` to ensure metric digits never jitter during count-up animations.

---

## 5. Component Patterns & Specifications

### 5.1 Left Sidebar
- White in light mode with subtle right border (`#E2E8F0`).
- Logo: GateRail brand with original inline SVG shield/gate mark and subtitle "DevSecOps Policy-as-Code".
- Grouped sections with uppercase tracked labels:
  - **DASHBOARD**: Overview, Pipeline runs
  - **ANALYSIS**: Findings, Stage analysis, Runtime policy
  - **REPORTS**: Fix checklist, Evidence
- Active item: soft blue pill (`#EFF6FF`), blue text (`#1D4ED8`), and blue left indicator bar.
- Footer: "Sample data" info card explaining that verified test data is displayed until the live FastAPI backend is connected.
- Collapse button: collapses sidebar to an icon rail on desktop, persisted in browser storage.

### 5.2 Top Bar
- Sidebar collapse toggle button.
- Wide search input trigger displaying `Ctrl K` key hint, opening the accessible Command Palette.
- Fullscreen toggle, Theme toggle (light/dark mode with `localStorage` persistence).
- Notification bell with unread dot, displaying recent failed gate events.
- User profile chip: initials avatar `PT`, "Project Team", role "Admin", dropdown chevron.

### 5.3 Page Header Template (Used on Every Page)
- Breadcrumb with Home icon > Section > Page Name.
- Bold H1 page title.
- One-line plain-English description explaining what the page shows.
- Action buttons slot.
- Dynamic document title synchronization: `${title} · GateRail`.

### 5.4 Gradient KPI Cards
- Gradient background (Blue, Emerald, Cyan, Orange-Red, Amber).
- Small white uppercase label with (?) definition tooltip.
- Large 36px bold tabular metric with count-up animation on load.
- Delta line: trend arrow with "vs baseline run #38".
- Translucent rounded icon tile (top right).
- Soft translucent decorative circles (bottom right).
- Hover effect: gentle 2px elevation and subtle sheen.

### 5.5 Signature Interaction 1: Gate Rail Track
Complete specification of the pipeline simulation interaction:
- **Six Sequential Gate Nodes**:
  1. `Gitleaks` (Duration: 12s, Tool: Gitleaks) — Secret scanning.
  2. `SonarCloud + Checkov` (Duration: 65s, Tools: SonarCloud & Checkov) — SAST and IaC checks.
  3. `Docker build + Trivy` (Duration: 100s, Tool: Trivy) — Container build and CVE scan.
  4. `Cosign + ECR push` (Duration: 22s, Tools: Cosign & Amazon ECR) — Image signing and push.
  5. `Kyverno admission` (Duration: 4s, Tool: Kyverno) — Kubernetes admission policy check.
  6. `ZAP scan` (Duration: 190s, Tool: OWASP ZAP) — DAST dynamic staging scan.
- **Moving Glowing Packet**: Travels along the track connecting active and passed nodes.
- **Run Switcher Chips**:
  - Run `#42` (Passed — Green)
  - Run `#41` (Failed at Trivy — Red)
  - Run `#40` (Failed at SonarCloud — Red)
  - Run `#39` (Failed at Gitleaks — Red)
  - Run `#38` (Baseline — Dimmed)
- **Node States**:
  - `idle`: Pending node (dimmed boundary).
  - `running`: Node actively executing (pulse animation, packet centered).
  - `passed`: Node passed successfully (green checkmark, glowing connection line).
  - `failed`: Gate failed (red ✕ with shake animation, packet turns red).
  - `skipped`: Subsequent nodes after failure (opacity 40%).
- **Replay Run Button**: Triggers full simulation step-by-step through each gate.
- **Live Run-Time Counter**: Starts at 32s baseline and adds elapsed stage execution times in real time (reaching 7m 05s / 425s for run #42).
- **Plain-English Status Message**: Displays the human-readable gate decision (e.g. *"Stopped at Trivy: a critical vulnerability was found, so no image was released."*).

### 5.6 Signature Interaction 2: Before/After Scrubber
Complete specification of the progressive remediation scrubber:
- **Range Slider**: Continuous slider from 0% (Before) to 100% (After).
- **Five Tracked Metrics**:
  1. `Critical CVEs`: 12 ➔ 0 (Trivy)
  2. `Leaked secrets`: 4 ➔ 0 (Gitleaks)
  3. `Misconfigurations`: 31 ➔ 3 (Checkov)
  4. `ZAP high alerts`: 5 ➔ 0 (OWASP ZAP)
  5. `Unsigned images admitted`: 3 ➔ 0 (Kyverno)
- **Dynamic Derived Headline**: Dynamically recalculates `{eliminated} of 55 tracked issues eliminated` (52 eliminated at 100%).
- **Gate Time Pill**: Displays `Gates add +6m 33s to each run` (+393 seconds total overhead).
- **Initial Glide Animation**: Automatically slides from 0% to 100% over 1500ms on first load with smooth cubic ease-out.
- **Accessible Screen Reader Table**: Contains a visually hidden semantic HTML `<table>` (`.sr-only`) cataloging all 5 metrics, tools, baseline, and remediated figures.

### 5.7 Quick-Link Cards Row
- Grid of 6 small white cards with 16px radius.
- Colored line icon tile, bold title, and grey one-line subtitle.
- Links directly to: Pipeline runs, Findings, Stage analysis, Fix checklist, Runtime policy, Evidence.

### 5.8 Chart Cards
- Universal surface with 16px radius, 1px border, and soft shadow.
- Header with icon, title, and right-aligned "View details" link.
- Visualizations:
  - **Pipeline Duration Trend**: Recharts area chart with linear blue gradient fill, dashed gridlines, and custom tooltip.
  - **Remediation Donut Rings**: SVG circular progress rings showing percentage remediated per tool with center percentage and counts below.
- Takeaway Caption: Every chart card displays a computed, one-sentence plain-English takeaway caption.

---

## 6. Carried-Over Operational & Tone Rules
1. **One Title Per Page**: Page titles exist exclusively in `PageHeader`, never duplicated in top bars.
2. **Terminology & Jargon**: The first appearance of technical abbreviations (CVE, SAST, admission controller, DAST) has a (?) tooltip definition.
3. **Say "Blocked Before Merge"**: Never use "purged" or destructive terminology.
4. **Authentic Gate Count**: The gate count comes from data (6 gates), never hardcoded.
5. **Designed Empty States**: Any page not yet fully implemented displays a clean, designed empty state with custom inline SVG illustrations. Never show raw milestone text ("Milestone M2", "Coming in M3").
6. **No Fake Live Status**: No fake blinking green live status dots while running on sample data.

---

## 7. Motion & Animation Standards
- **Durations**: 150ms to 700ms with smooth cubic-bezier easing.
- **Count-Up Numbers**: Key metric figures count up from 0 to value on load.
- **Prefers-Reduced-Motion**: All animations (slider glide, count-up numbers, gate step delays, hover lifts) are bypassed when `prefers-reduced-motion: reduce` is detected.
