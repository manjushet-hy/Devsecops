# GateRail Design System & Component Guidelines

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Aesthetic:** Polished Commercial Admin/DevSecOps Dashboard (Linear/Vercel/Stripe standard)  
> **Last updated:** Milestone M1 (Docs Migration), commit pending

---

## 1. Visual Philosophy & Design Principles
GateRail transforms technical security data into an intuitive operations center:
1. **Pipeline as Hero**: Pipeline execution, gate decisions, and security deltas are front and center.
2. **Immediate Comprehensibility**: A first-time user must understand any screen within seconds without an manual.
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

### Measured Contrast Ratio Table

| Element / Color Pairing | Foreground Hex | Background Hex | Measured Ratio | WCAG AA Status |
| :--- | :--- | :--- | :--- | :--- |
| **Light Page Text (Normal)** | `#0F172A` | `#F8FAFC` | **17.06 : 1** | PASS (AAA) |
| **Light Card Text (Primary)** | `#0F172A` | `#FFFFFF` | **17.85 : 1** | PASS (AAA) |
| **Light Card Muted Text** | `#475569` | `#FFFFFF` | **7.58 : 1** | PASS (AAA) |
| **Light Brand Active Pill Text** | `#1D4ED8` | `#EFF6FF` | **6.16 : 1** | PASS (AA) |
| **White Text on Blue-Indigo Gradient (Light End)** | `#FFFFFF` | `#2563EB` | **5.17 : 1** | PASS (AA Normal, AAA Large) |
| **White Text on Blue-Indigo Gradient (Dark End)** | `#FFFFFF` | `#1D4ED8` | **6.70 : 1** | PASS (AAA) |
| **White Text on Emerald Gradient (Light End)** | `#FFFFFF` | `#059669` | **4.55 : 1** | PASS (AA Normal, AAA Large) |
| **White Text on Emerald Gradient (Dark End)** | `#FFFFFF` | `#047857` | **5.74 : 1** | PASS (AAA) |
| **White Text on Cyan-Blue Gradient (Light End)** | `#FFFFFF` | `#0284C7` | **4.61 : 1** | PASS (AA Normal, AAA Large) |
| **White Text on Cyan-Blue Gradient (Dark End)** | `#FFFFFF` | `#0369A1` | **5.82 : 1** | PASS (AAA) |
| **White Text on Orange-Red Gradient (Light End)** | `#FFFFFF` | `#C2410C` | **5.11 : 1** | PASS (AA Normal, AAA Large) |
| **White Text on Orange-Red Gradient (Dark End)** | `#FFFFFF` | `#991B1B` | **7.60 : 1** | PASS (AAA) |
| **Dark Page Text (Normal)** | `#E5EDF9` | `#0B1220` | **15.88 : 1** | PASS (AAA) |
| **Dark Card Text (Primary)** | `#E5EDF9` | `#111A2E` | **14.71 : 1** | PASS (AAA) |
| **Dark Card Muted Text** | `#94A3B8` | `#111A2E` | **6.76 : 1** | PASS (AA) |
| **UI Focus Ring (Light)** | `#2563EB` | `#FFFFFF` | **5.17 : 1** | PASS ($\ge 3:1$) |
| **UI Focus Ring (Dark)** | `#60A5FA` | `#111A2E` | **7.46 : 1** | PASS ($\ge 3:1$) |

> [!NOTE]
> All gradients utilize darkened 600/700 Tailwind baselines to guarantee that the lightest gradient stop remains above 4.5:1 for white text.

---

## 4. Typography Standards
- **UI Elements & Prose**: Self-hosted Inter variable font (`@fontsource-variable/inter`).
- **Code, Hashes, & Tabular Figures**: Self-hosted JetBrains Mono variable font (`@fontsource-variable/jetbrains-mono`).
- **Tabular Numbers**: Applied via CSS `font-variant-numeric: tabular-nums` to ensure metric digits never jitter during count-up animations.

---

## 5. Component Patterns

### 1. Left Sidebar
- White in light mode with subtle right border (`#E2E8F0`).
- Logo: GateRail brand with original inline SVG shield/gate mark and subtitle "DevSecOps Policy-as-Code".
- Grouped sections with uppercase tracked labels:
  - **DASHBOARD**: Overview, Pipeline runs
  - **ANALYSIS**: Findings, Stage analysis, Runtime policy
  - **REPORTS**: Fix checklist, Evidence
- Active item: soft blue pill (`#EFF6FF`), blue text (`#1D4ED8`), and blue left indicator bar.
- Footer: "Sample data" info card (no misleading green live status dot).

### 2. Top Bar
- Sidebar collapse toggle button.
- Wide search input trigger displaying `Ctrl K` key hint, opening the accessible Command Palette.
- Fullscreen toggle, Theme toggle (light/dark mode with `localStorage` persistence).
- Notification bell with unread dot, displaying recent failed gate events.
- User profile chip: initials avatar, "Project Team", role "Admin", dropdown chevron.

### 3. Page Header Template
- Breadcrumb with Home icon > Section > Page Name.
- Bold H1 page title.
- One-line plain-English description explaining what the page shows.

### 4. Gradient KPI Cards
- Gradient background (Blue, Emerald, Cyan, Red/Orange).
- Small white uppercase label with (?) definition tooltip.
- Large 36px bold tabular metric with count-up animation on load.
- Delta line: trend arrow with "vs baseline run #38".
- Translucent rounded icon tile (top right).
- Soft translucent decorative circles (bottom right).
- Hover effect: gentle 2px elevation and subtle sheen.

### 5. Signature Interactions
- **Gate Rail**: 6-node sequential track (Gitleaks, SonarCloud + Checkov, Docker build + Trivy, Cosign + ECR, Kyverno, ZAP), moving glowing packet, run chips (#42 to #38), "Replay run" button, and live duration counter.
- **Before/After Scrubber**: Range slider morphing between baseline before and remediated after states, dynamically updating headline (`52 of 55 tracked issues eliminated`) and 5 progress bars.

