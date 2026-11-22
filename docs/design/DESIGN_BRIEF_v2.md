# Design Brief v2: Product-Grade Dashboard

This brief SUPERSEDES the visual direction of the earlier "Mission Control" brief (floating pill menu, glass cards). KEEP from that brief: the two signature interactions (Gate Rail with replay, Before/After scrubber), the accessibility rules and the tone rules.

## 0. References
- Screenshots: `docs/design/reference-1-dashboard.png`, `reference-2-analytics.png`, `reference-3-lms.png`. Study them closely.
- They show a commercial admin-template style. Copy the visual approach: layout, spacing, card styles, chart styles, interactions. Do NOT copy its name, logo, text, icon set, code or any asset.
- Product name for our app (working title): **DevSecOps Console**, subtitle "Policy-as-Code". Use a simple original logo mark (a shield in a rounded square, drawn as inline SVG).

## 1. Goal
It must look like a polished commercial product, and a first-time user must understand any screen within seconds, without explanation.

## 2. What to reproduce from the references
**App shell**
- Left sidebar (white in light mode): logo and product name, small uppercase tracked section labels, line icons with labels, a soft blue pill behind the active item with blue text, thin scrollbar, collapse button.
- Top bar: sidebar-collapse button, wide search field with a `Ctrl K` key hint (opens the command palette), fullscreen button, theme toggle, notification bell with a dot, user chip (initials avatar, name, role, chevron). The user chip and notifications use DUMMY data (for example "Project Team", role "Admin"; the bell lists the latest failed gates from the mock runs).
- Content area: light grey-blue background (#F8FAFC in light mode), max width about 1440px.

**Page template (EVERY page uses it)**
Breadcrumb (home icon > section > page), bold H1, one-line plain-English description, a row of KPI cards, then chart or content cards.

**KPI cards**
Gradient background, label (small, white), large bold number (about 36px, tabular figures), a change line with an arrow and "vs baseline run #38", a translucent rounded icon tile top right, two soft translucent circles as decoration bottom right. Hover: lift 2px and a gentle sheen. Count-up animation on load.

**Quick-link cards row**
Small white cards, coloured line icon, bold title, grey one-line subtitle. Each links to a page.

**Chart cards**
White, 16px radius, 1px border, soft shadow, header with icon, title and a right-aligned "View details" link. Charts (Recharts): smooth area line with a gradient fill, rounded-top bars, dual-area with legend dots, donut rings with the percentage in the centre and the label below, dashed gridlines, minimal axes. Every chart gets a one-sentence takeaway caption computed from the data (for example "Critical vulnerabilities fell from 12 to 0 after the pipeline.").

**Typography and spacing**
Inter (variable) for UI, JetBrains Mono for key hints, commit hashes and durations, both self-hosted. 8px spacing grid, generous padding, card gaps of 24px.

## 3. Our navigation
- DASHBOARD: Overview, Pipeline runs
- ANALYSIS: Findings, Stage analysis, Runtime policy
- REPORTS: Fix checklist, Evidence

Sidebar footer: a small info card saying "Sample data" with a short explanation (no fake live-status dot).

## 4. Colour and contrast rules
- Palette: indigo to violet, emerald, cyan, orange to red, amber, on white cards. Tailwind-style 600/700 shades.
- White text on any gradient must reach WCAG AA. The lighter orange, cyan, emerald and amber shades fail with white text, so the LIGHTEST point of each gradient must be dark enough. Measure every gradient (both ends) and record the ratios in docs/04-DESIGN-SYSTEM.md. Large bold numbers need 3:1, small labels 4.5:1.
- Colour has meaning: indigo/violet = overall or neutral, emerald = resolved or passed, cyan = pipeline or time, orange/red = needs attention. Never use a red or orange gradient for good news. Severity colours (Critical red, High orange, Medium dark amber, Low slate) appear only on findings and are never the only signal.
- Dark mode is designed, not inverted: deep blue-slate surfaces, same gradients slightly deepened, white text re-checked.

## 5. Pages and DUMMY data
Every number and label comes from the typed mock data layer (`src/services`), never hard-coded in a component. Keep the sample figures consistent everywhere: critical CVEs 12 to 0, secrets 4 to 0, misconfigurations 31 to 3, ZAP high alerts 5 to 0, unsigned images admitted 3 to 0. Gate stages: Gitleaks 12s, SonarCloud + Checkov 65s, Docker build + Trivy 100s, Cosign + ECR push 22s, Kyverno admission 4s, ZAP scan 190s, baseline 32s. Runs: #42 passed, #41 failed at Trivy, #40 failed at SonarCloud, #39 failed at Gitleaks, #38 baseline.

1. **Overview**: 4 gradient KPI cards (Critical vulnerabilities, Leaked secrets, Misconfigurations, Added pipeline time). A row of 6 quick-link cards (Pipeline runs, Findings, Stage analysis, Fix checklist, Runtime policy, Evidence) with plain subtitles. Chart row: the Gate Rail with run chips and Replay (wide card) and the Before/After scrubber. Below: remediation progress rings per tool (derived from findings) and the latest run list.
2. **Pipeline runs**: KPI cards (total runs, passed, failed, average duration), an area chart of run duration, a runs table with expandable stages and failure advice.
3. **Findings**: KPI cards by severity, filters, search, table with "why it matters" and "how to avoid it".
4. **Stage analysis**: tabs per tool (Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, ZAP), each with KPI cards, a dual-area before/after trend, donut rings and the common mistake with how to avoid it.
5. **Runtime policy**: KPI cards (admitted, rejected, rules enforced), the deployment simulator, the admission log.
6. **Fix checklist**: progress rings (fix now, fix soon, backlog), grouped checklist, open-only filter.
7. **Evidence**: KPI cards, report table.

## 6. "Easy to understand" rules
- Every KPI has a plain-English subtitle (what it measures and which tool produced it) and a (?) tooltip definition.
- Every page has a one-line description; every chart has a takeaway caption.
- Avoid jargon without a hint. The first use of a term (CVE, SAST, admission controller) has a tooltip.
- A designed empty state for any page not yet built ("Coming in M3"), with a small inline SVG illustration. No milestone or placeholder text elsewhere.

## 7. Motion
Count-up numbers, staggered card entrance, chart draw-in, page cross-fade, hover lift, shimmer skeletons. 150 to 700 ms, smooth easing. Disable everything under prefers-reduced-motion. No new animation library without my approval.

## 8. Rules carried over
One title per page. Keep the "Sample data" badge. Say "blocked before merge", never "purged". Gate count comes from data. Keyboard access, visible focus, aria-pressed on toggles, role="status" for live messages, charts with text summaries and hidden data tables. WCAG AA in both modes.

## 9. Process
Merge this brief into `docs/04-DESIGN-SYSTEM.md` (keep the original in docs/design/ for reference). Update tests and the documentation set (see DOCS_PROTOCOL.md). Save light, dark and mobile screenshots of Overview and one other page into `docs/screenshots/`. Make one commit `feat: product-grade dashboard redesign`, then STOP for my review.
