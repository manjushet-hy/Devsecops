# Documentation Index

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone M2 (Review Fixes & Services Layer Integration)

This repository maintains single-purpose, structured documentation inside `docs/`. Every file has a specific purpose and a defined update trigger.

| Document | Purpose | Update Trigger |
| :--- | :--- | :--- |
| [`00-INDEX.md`](file:///d:/DevSecops/docs/00-INDEX.md) | Central documentation map, document purposes, and update triggers. | Whenever any document is added, renamed, or restructured. |
| [`01-AGENT-INSTRUCTIONS.md`](file:///d:/DevSecops/docs/01-AGENT-INSTRUCTIONS.md) | Mandatory agent governance rules, scope guard, review pack rules, and code standards. | Whenever project rules, scope guard, or agent standards change (requires explicit approval). |
| [`02-PROJECT-BRIEF.md`](file:///d:/DevSecops/docs/02-PROJECT-BRIEF.md) | High-level project specifications, AWS architecture, security toolchain, and academic viva defense goals. | Whenever project requirements, pipeline tools, or target metrics change. |
| [`03-SYSTEM-ARCHITECTURE.md`](file:///d:/DevSecops/docs/03-SYSTEM-ARCHITECTURE.md) | Comprehensive architecture diagrams (Mermaid) for pipeline gates, frontend layers, and scanner data flow, plus API contract. | Whenever architecture, component layers, data flows, or REST API endpoints are added/changed. |
| [`04-DESIGN-SYSTEM.md`](file:///d:/DevSecops/docs/04-DESIGN-SYSTEM.md) | Design tokens, color palette, typography, component standards, signature interactions, and WCAG AA contrast audit ratios. | Whenever tokens, theme styling, UI components, or accessibility contrast values change. |
| [`05-FOLDER-STRUCTURE.md`](file:///d:/DevSecops/docs/05-FOLDER-STRUCTURE.md) | Complete directory tree and detailed file index describing what every directory and file contains and why it exists. | Whenever files or directories are created, renamed, moved, or deleted. |
| [`06-CODE-EXPLANATION.md`](file:///d:/DevSecops/docs/06-CODE-EXPLANATION.md) | In-depth breakdown of every module, component, hook, and service: purpose, data flow, accessibility, tests, and viva defense Q&A. | Whenever components, hooks, utilities, or services are added, refactored, or modified. |
| [`07-DEVELOPMENT-LOG.md`](file:///d:/DevSecops/docs/07-DEVELOPMENT-LOG.md) | Append-only engineering log tracking every milestone, feature, change, architectural decision, and error solution. | Every single task before completion (append-only entry `DL-xxx`). |
| [`08-DEPENDENCIES.md`](file:///d:/DevSecops/docs/08-DEPENDENCIES.md) | Package manifest cataloging every runtime and development dependency, version, justification over alternatives, and security audit. | Whenever packages are installed, upgraded, or uninstalled. |
| [`09-MOCK-DATA-REGISTER.md`](file:///d:/DevSecops/docs/09-MOCK-DATA-REGISTER.md) | Inventory of all static/mock datasets, consumed components, mock-to-real transition plan, and future FastAPI endpoints. | Whenever mock datasets are added, expanded, or transitioned to real backend endpoints. |
| [`design/`](file:///d:/DevSecops/docs/design/) | Design references, specification briefs (`DESIGN_BRIEF_v2.md`), and visual screenshots. | When new design briefs or UI templates are provided. |
| [`screenshots/`](file:///d:/DevSecops/docs/screenshots/) | Milestone visual verification captures (light, dark, and mobile viewport screenshots). | At milestone completion checkpoints. |
| [`review/`](file:///d:/DevSecops/docs/review/) | Milestone review packs (`M{n}-review.md`) summarizing goals, commits, verification runs, and viva highlights. | At the completion of each milestone review gate. |

