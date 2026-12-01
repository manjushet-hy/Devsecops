# Documentation Index

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** Milestone B1 (Contract-First FastAPI Backend & Real Verification)

This repository maintains single-purpose, structured documentation inside `docs/`. Every file has a specific purpose and a defined update trigger.

| Document | Purpose | Update Trigger |
| :--- | :--- | :--- |
| [`00-INDEX.md`](00-INDEX.md) | Central documentation map, document purposes, and update triggers. | Whenever any document is added, renamed, or restructured. |
| [`01-AGENT-INSTRUCTIONS.md`](01-AGENT-INSTRUCTIONS.md) | Mandatory agent governance rules, scope guard, review pack rules, and code standards. | Whenever project rules, scope guard, or agent standards change (requires explicit approval). |
| [`02-PROJECT-BRIEF.md`](02-PROJECT-BRIEF.md) | High-level project specifications, AWS architecture, security toolchain, and academic viva defense goals. | Whenever project requirements, pipeline tools, or target metrics change. |
| [`03-SYSTEM-ARCHITECTURE.md`](03-SYSTEM-ARCHITECTURE.md) | Comprehensive architecture diagrams (Mermaid) for pipeline gates, frontend layers, and scanner data flow, plus API contract. | Whenever architecture, component layers, data flows, or REST API endpoints are added/changed. |
| [`04-DESIGN-SYSTEM.md`](04-DESIGN-SYSTEM.md) | Design tokens, color palette, typography, component standards, signature interactions, and WCAG AA contrast audit ratios. | Whenever tokens, theme styling, UI components, or accessibility contrast values change. |
| [`05-FOLDER-STRUCTURE.md`](05-FOLDER-STRUCTURE.md) | Complete directory tree, enforced naming conventions, and detailed file inventory describing what every directory and file contains. | Whenever files or directories are created, renamed, moved, or deleted. |
| [`06-CODE-EXPLANATION.md`](06-CODE-EXPLANATION.md) | In-depth breakdown of every module, component, hook, and service: purpose, data flow, accessibility, tests, and viva defense Q&A. | Whenever components, hooks, utilities, or services are added, refactored, or modified. |
| [`07-DEVELOPMENT-LOG.md`](07-DEVELOPMENT-LOG.md) | Append-only engineering log tracking every milestone, feature, change, architectural decision, and error solution. | Every single task before completion (append-only entry `DL-xxx`). |
| [`08-DEPENDENCIES.md`](08-DEPENDENCIES.md) | Package manifest cataloging every runtime and development dependency, version, justification over alternatives, and security audit. | Whenever packages are installed, upgraded, or uninstalled. |
| [`09-MOCK-DATA-REGISTER.md`](09-MOCK-DATA-REGISTER.md) | Inventory of all mock and real datasets, consumer components, and backend sources. | Whenever mock datasets are added, expanded, or transitioned to real backend endpoints. |
| [`10-TEST-CASES-AND-RESULTS.md`](10-TEST-CASES-AND-RESULTS.md) | Master register of all backend (Pytest) and frontend (Vitest) test specifications, assertions, and execution results. | Whenever test suites are modified, new tests added, or execution results recorded. |
| [`11-GLOSSARY.md`](11-GLOSSARY.md) | Plain-English glossary explaining every DevSecOps, security tool, cloud, and testing term used in GateRail. | Whenever new tools, terms, or domain concepts are introduced. |
| [`12-USER-GUIDE.md`](12-USER-GUIDE.md) | Step-by-step user guide walking through navigation shortcuts, all 7 screens, simulators, and testing URL flags. | Whenever UI screens, navigation flows, or interactive controls change. |
| [`13-DOCS-PROTOCOL.md`](13-DOCS-PROTOCOL.md) | Permanent protocol governing the multi-file documentation architecture, templates, and update matrix. | Whenever documentation governance rules change. |
| [`design/`](design/) | Design references and specification briefs ([`DESIGN_BRIEF_v2.md`](design/DESIGN_BRIEF_v2.md)). | When new design briefs or UI templates are provided. |
| [`review/`](review/) | Milestone review packs (`M{n}-review.md`, `B{n}-review.md`) summarizing goals, commits, verification runs, and viva highlights. | At the completion of each milestone review gate. |

---

## Milestone Status Overview

| Milestone | Scope / Deliverable | Status | Review Pack |
| :--- | :--- | :--- | :--- |
| **M0** | Setup, repository initialization, and governance logs | **Completed** | Recorded in [`07-DEVELOPMENT-LOG.md`](07-DEVELOPMENT-LOG.md) (`DL-001`–`DL-005`) |
| **M1** | GateRail product design, tokens, WCAG AA contrast, responsive shell | **Completed** | Recorded in [`07-DEVELOPMENT-LOG.md`](07-DEVELOPMENT-LOG.md) (`DL-006`–`DL-009`) |
| **M2** | Overview operations center, GateRail track with Replay, Scrubber, KPI cards | **Completed** | Recorded in [`07-DEVELOPMENT-LOG.md`](07-DEVELOPMENT-LOG.md) (`DL-010`–`DL-012`) |
| **B1** | Contract-first FastAPI backend, 1:1 Pydantic models, sample data, 12 pytest tests | **Completed** | [`docs/review/B1-review.md`](review/B1-review.md) |
| **B2** | NVD CVE ingestion engine, SQLite store, CLI tool, GET /api/cves/{cve_id} router | **Completed** | [`docs/review/B2-review.md`](review/B2-review.md) |
| **M3** | Pipeline runs history catalog and stage execution details | **Completed** | [`docs/review/M3-review.md`](review/M3-review.md) |
| **M4** | Findings catalog and prioritized Fix Checklist | **Completed** | [`docs/review/M4-review.md`](review/M4-review.md) |
| **M5** | Per-tool Stage Analysis views | **Completed** | [`docs/review/M5-review.md`](review/M5-review.md) |
| **M6** | Kyverno Runtime Policy simulator | **Completed** | [`docs/review/M6-review.md`](review/M6-review.md) |
| **M7** | Compliance Evidence, accessibility audit, final polish | **Completed** | [`docs/review/M7-review.md`](review/M7-review.md) |


