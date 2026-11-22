# Design Brief: Mission Control Redesign

DESIGN DIRECTION CHANGE. Treat this as a product-design brief. Do not start M2 features until the new design system and the Overview hero are done, then continue with M2 as planned. Log this as a new entry in docs/DEVELOPMENT_LOG.md (type: Design decision / Change). Reconcile with any earlier redesign instructions: this brief wins.

## Reference
- Visual reference: `docs/design/mission_control_reference.html`. Open it in a browser, in light and in dark mode, and also read any screenshots in `docs/design/`.
- Match its look and its interactions closely. Where the reference and this text differ, follow the reference.
- The reference is a design mock, not production code. Do not copy its HTML. Rebuild it properly with the project stack (React, TypeScript, Tailwind, typed mock data).

## Concept
"Mission Control for your pipeline". The pipeline itself is the hero of the product, not a grid of generic cards.

## Visual language
- White and blue. Brand gradient from blue #2563EB to indigo #6366F1 (check contrast and adjust). No maroon anywhere.
- Page background: soft mesh of blue, indigo and cyan glows on a near-white page. Dark mode is designed, not inverted: deep blue-slate #0A1020 with luminous blue accents.
- Frosted-glass cards: translucent surface, 1px border, large radius (20px), layered soft shadows, backdrop blur.
- Typography: Inter (variable) for UI, JetBrains Mono for code-like roles (commit hashes, durations, tool names). Self-host both via Fontsource and uninstall IBM Plex. Very large, tight-tracked headline; tabular numbers everywhere.
- Navigation: a floating pill menu at the top (not a heavy sidebar) that scrolls sideways on small screens, plus a Ctrl+K command palette (accessible dialog, focus trap, Escape closes) to jump between pages and toggle the theme.
- Semantic severity colours stay (Critical red, High orange, Medium dark amber); never colour alone. Resolved or zero values show outcome chips ("Resolved", "Gate passed"), never severity badges.

## Signature interactions (build these on the Overview)
1. **Gate rail.** Six nodes in order: Gitleaks, SonarCloud + Checkov, Docker build + Trivy, Cosign + ECR push, Kyverno admission, ZAP scan, each with its duration. A glowing packet travels along a track. Run chips (#42 Passed, #41 Failed at Trivy, #40 Failed at SonarCloud, #39 Failed at Gitleaks, #38 Baseline) and a Replay button. Replay animates node by node: running (pulse), passed (gradient check), failed (red cross with a short shake and the packet turns red), later nodes dimmed. A status line explains the outcome in plain English, and a live run-time counter adds the real stage durations on top of the 32s baseline.
2. **Before/after scrubber.** A slider from Before to After. All five metrics morph live (number and bar): critical CVEs 12 to 0, leaked secrets 4 to 0, misconfigurations 31 to 3, ZAP high alerts 5 to 0, unsigned images admitted 3 to 0. On first load it glides from Before to After once. The headline ("52 of 55 tracked issues eliminated") is DERIVED from the data and updates as you drag.
3. Staggered card entrance, count-up numbers, chart draw-in, page cross-fade, shimmer skeletons, and tooltips that define each metric. 150 to 700 ms with smooth easing. Everything is disabled under prefers-reduced-motion, and the app is fully usable without animation.

## Rules
- No placeholder or milestone text on screen. A page that is not built yet shows a designed empty state ("Coming in M3") with a small inline SVG illustration.
- One title per page. No fake live-status dots while data is sample data. Keep the "Sample data" badge.
- Say "blocked before merge", never "purged". The gate count must come from data (six stages).
- WCAG AA contrast in light and dark, keyboard access, visible focus, aria-pressed on toggles, role="status" for live messages, charts with text summaries and hidden data tables.
- All numbers come from the typed mock data layer, not hard-coded in components.
- No new animation library unless you justify it in the log and I approve it. Prefer CSS and the Web Animations API.

## Deliverables
- Update design tokens, shell and common components to this language.
- Build the Gate Rail and Before/After Scrubber as reusable components with tests (the derived headline, and the replay state sequence for a passed run and a failed run).
- Update docs/DEVELOPMENT_LOG.md with reasons and alternatives rejected, update the dependency table and file index, run type-check, lint, tests and build, save light, dark and mobile screenshots of the Overview into docs/screenshots/, and make one commit: `feat: product-grade mission-control design`.
- Then STOP and give me the summary and what to open to check it.
