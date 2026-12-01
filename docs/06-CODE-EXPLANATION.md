# Code Architecture & Viva Defense Reference

> **Product Name:** GateRail · DevSecOps Policy-as-Code  
> **Academic Project:** DevSecOps Pipeline with Policy-as-Code  
> **Last updated:** End-to-End Audit & E2E Hardening

This document provides a technical walkthrough for each frontend component, hook, and module in GateRail, designed specifically to help the student explain and defend the implementation during an academic viva defense.

---

## 1. `GateRail.tsx` (Signature Interaction 1: Pipeline Gate Rail)
- **Purpose**: Simulates the execution of the 6-stage DevSecOps pipeline, showing how artifacts move through automated security gates and how failures stop the pipeline ("fail-secure").
- **Where Used**: `OverviewPage.tsx`.
- **Inputs (Props)**:
  - `onRunChange?: (run: PipelineRun) => void` (optional callback notifying parent of run selection).
- **Data Source**: `src/services/mockData.ts` (`MOCK_STAGES`, `MOCK_RUNS`, `BASELINE_SECONDS`).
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
- **Tests**: `src/components/gate-rail/__tests__/GateRail.test.tsx` (5 tests covering rendering, node states, duration accumulation, failure halting, and baseline skipping).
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
- **Data Source**: `src/services/mockData.ts` (`MOCK_TRACKED_METRICS`).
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
- **Tests**: `src/components/gate-rail/__tests__/BeforeAfterScrubber.test.tsx` (4 tests covering headline derivation, 50% intermediate position, and table rendering).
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

---

## 6. `QuickLinkCard.tsx` (Navigation Quick-Link Card)
- **Purpose**: Provides a compact, visually rich link to one of the 6 detailed dashboard sections.
- **Where Used**: `OverviewPage.tsx` quick navigation row.
- **Inputs (Props)**:
  - `to`: Destination route.
  - `title`: Page title.
  - `subtitle`: One-line plain-English description.
  - `icon`: Lucide SVG icon.
  - `iconColorClass`, `iconBgClass`: Custom icon container colors.
- **How It Works**: Wraps an accessible `Link` from `react-router-dom` with a colored icon tile, bold title, and arrow hover slide.
- **Viva Defense Question & Answer**:
  - *Question*: "Why provide quick links on the Overview page if you already have a sidebar?"
  - *Answer*: "The Overview page serves as an executive operations landing view. Quick-link cards surface contextual sub-summaries (e.g. '55 tracked issues & fixes') that guide non-technical stakeholders directly to relevant deep dives without navigating menu trees."

---

## 7. `ChartCard.tsx` (Universal Chart Container)
- **Purpose**: Encapsulates data visualizations and summary tables in a consistent 16px radius surface with title, icon, right-aligned 'View details' link, and a computed takeaway caption.
- **Where Used**: `OverviewPage.tsx`, `PipelineRunsPage.tsx`, `StageAnalysisPage.tsx`.
- **Inputs (Props)**: `title`, `icon`, `viewDetailsTo`, `takeawayCaption`, `children`.
- **Why Built This Way**: Enforces design rule 6: every chart must have a plain-English takeaway caption computed from the data so users understand the conclusion without analyzing axes.

---

## 8. `RemediationDonutRings.tsx` (Per-Tool Remediation Donut Rings)
- **Purpose**: Displays the percentage of vulnerabilities remediated for each security tool as an SVG circular progress ring.
- **Where Used**: `OverviewPage.tsx`, `StageAnalysisPage.tsx`.
- **Data Source**: Derived directly from `TRACKED_METRICS` (`SummaryResponse.trackedMetrics`) via `mockData.ts` / `/api/summary`.
- **How It Works**:
  1. Computes percentage: `Math.round(((before - after) / before) * 100)`.
  2. Renders SVG `<circle>` with `strokeDasharray` equal to circumference ($2\pi r$) and `strokeDashoffset` scaled to percentage.
  3. Displays bold percentage in the ring center, tool name, and raw counts (`before ➔ after`) below.
- **Viva Defense Question & Answer**:
  - *Question*: "Why use individual donut rings instead of a single stacked bar chart?"
  - *Answer*: "Each security tool operates at a different pipeline gate (SAST vs. Container CVE vs. Secret scanning). Donut rings evaluate each tool's remediation performance independently on a 0–100% scale, preventing high misconfiguration counts (31) from visually drowning out critical secret leaks (4)."

---

## 9. `PipelineDurationChart.tsx` (Pipeline Duration Trend Area Chart)
- **Purpose**: Displays execution duration across pipeline runs (#38 baseline through #42 hardened release).
- **Where Used**: `OverviewPage.tsx`, `PipelineRunsPage.tsx`.
- **Data Source**: `Run[]` prop from `runService.ts` via services layer.
- **How It Works**: Uses Recharts `AreaChart` with an SVG linear gradient fill (`#2563EB`), interactive toggle buttons (All, Passed, Failed), subtle horizontal dashed gridlines, a custom tooltip displaying run outcome and failure stage, and a hidden semantic table (`.sr-only`) for accessibility.
- **Viva Defense Question & Answer**:
  - *Question*: "What does the sudden drop in duration for Run #39 represent?"
  - *Answer*: "Run #39 failed at Gate 1 (Gitleaks) after only 12 seconds due to an exposed AWS key. Because the pipeline is fail-secure, execution halted immediately, preventing wasted cloud compute on subsequent stages like container builds and ZAP scans."

---

## 10. `SkeletonLoader.tsx` (Accessible Loading Shimmer Placeholder)
- **Purpose**: Displays an animated shimmer placeholder while asynchronous data is fetching, preventing Cumulative Layout Shift (CLS).
- **Where Used**: `OverviewPage.tsx`, detail pages during data loading.
- **Accessibility Notes**: Features `role="status"`, `aria-busy="true"`, and a hidden screen reader announcement (`<span className="sr-only">Loading content...</span>`).
- **Why Restored**: Mandatory design rule requiring clear loading, empty, and error states on every page.

---

## 11. `EmptyState.tsx` (Generic Empty State Primitive)
- **Purpose**: Displays a friendly message, icon, and optional action button when catalog queries or filters return zero records.
- **Where Used**: Catalog views and fallback empty states.
- **Inputs (Props)**: `title`, `description`, `icon`, `actionLabel`, `onAction`.
- **Why Restored**: Ensures views never present blank containers or silent blanks when datasets are cleared or filters match zero items.

---

## 12. `LessonsTable.tsx` (Lessons from the Results Table)
- **Purpose**: Translates quantitative pipeline metrics into qualitative engineering takeaways and academic viva defense insights.
- **Where Used**: `OverviewPage.tsx`.
- **Data Source**: `MetricSummary` prop from `summaryService.ts` hydrated into text from `src/content/lessons.ts`.
- **How It Works**:
  1. Interpolates exact metric deltas (e.g., "12 Critical CVEs eliminated", "4 secrets blocked", "+6m 33s gate overhead").
  2. Renders expandable viva defense tip cards with explicit answers to common examiner questions.
  3. Includes accessible hidden table (`<table className="sr-only">`) for screen readers.

---

## 13. `useAsync.ts` (Asynchronous State Management Hook)
- **Purpose**: Manages `{ data, loading, error, execute }` lifecycle for data-fetching views.
- **Where Used**: `OverviewPage.tsx` and all forthcoming detail pages.
- **How It Works**: Executes the async promise on mount (if `immediate: true`), provides unmount protection via `isMountedRef`, and exposes an `execute()` function to support clean retry flows on failure.

---

## 14. `api.ts` (Transport Client & Strict Mock Switch)
- **Purpose**: Centralizes HTTP requests to the backend with explicit mode control.
- **Features**:
  - Controlled strictly by `VITE_USE_MOCK_DATA`.
  - **No silent fallbacks**: If real backend mode is active and the network fails, throws an explicit `ApiError`.
  - **Dev simulation**: Supports `?simulate=loading` (infinitely pending promise) and `?simulate=error` (simulated 500 error) for visual and automated testing.

---

## 15. `contrast.ts` & `pipelineTime.ts` (Automated Pure Calculations)
- **`contrast.ts`**: Calculates exact WCAG 2.1 relative luminance and contrast ratios for all design tokens and gradient stops, replacing manual estimations with verifiable unit tests (`contrast.test.ts`).
- **`pipelineTime.ts`**: Pure calculation functions deriving gate overhead (+6m 33s / 393s) and total run execution time (7m 05s / 425s) from stage durations and baseline (32s), tested in `pipelineTime.test.ts`.

---

## 16. Backend Architecture & Contract-First Microservice (`backend/`)

- **Purpose**: Provides a dedicated, high-performance REST API backend for the GateRail platform built with FastAPI, Pydantic v2, and Uvicorn.
- **Why Contract-First Without Database in Milestone B1**:
  - *Engineering Rationale*: Establishing and locking down the API contract and data schemas before introducing databases, ORMs, or ingestion pipelines prevents schema drift between frontend and backend.
  - *Reliability*: Enables full end-to-end frontend verification (`VITE_USE_MOCK_DATA=false`) against deterministic ground-truth figures.
- **Component Breakdown**:
  - `app/main.py`: Application entry point. Instantiates `FastAPI(title="GateRail API", version="1.0.0")`, binds `CORSMiddleware` strictly allowing `http://localhost:5173`, registers all routers under `/api`, and exposes root service metadata at `/`.
  - `app/config.py`: Type-safe settings management using `pydantic_settings.BaseSettings` with `SettingsConfigDict`. Parses `ALLOWED_ORIGINS`, `HOST`, `PORT`, and `ENVIRONMENT` with fallback defaults.
  - `app/models/schemas.py`: Domain data models built with Pydantic v2. Field names match frontend TypeScript interfaces in `frontend/src/types/models.ts` 1:1 (using camelCase attributes such as `durationSeconds`, `failedStageIndex`, `totalTracked`, `totalEliminated`).
  - `app/data/sample_data.py`: Central sample data repository providing ground-truth metrics for 5 historical runs (#42 to #38), 6 pipeline stages, 4 KPIs, 8 findings across all scanners, 5 Kyverno admission decisions, 5 compliance evidence artifacts, and 7 tool analyses.
  - `app/routers/`: Modular route controllers:
    - `health.py`: `GET /api/health` returning service readiness, timestamp, version, and operating mode (`static sample data`).
    - `summary.py`: `GET /api/summary` returning the executive KPI summary, timing overhead, and before/after metrics.
    - `runs.py`: `GET /api/runs` (list of 5 runs) and `GET /api/runs/{id}` (single run lookup with standard 404 handler when not found).
    - `findings.py`: `GET /api/findings` catalog of findings across all security tools.
    - `policy.py`: `GET /api/policy-decisions` Kyverno cluster admission audit logs.
    - `evidence.py`: `GET /api/evidence` cryptographic signatures and audit artifacts.
    - `stage_analysis.py`: `GET /api/stage-analysis` per-tool deep-dive metrics and avoidance advice.
  - `tests/test_api.py`: 12 automated pytest test cases using Starlette/HTTPX `TestClient` verifying HTTP status codes, schema response shapes against Pydantic models, 404 error responses, and CORS preflight headers.
- **Viva Defense Question & Answer**:
  - *Question*: "Why choose FastAPI over Flask or Django for this DevSecOps microservice?"
  - *Answer*: "FastAPI provides asynchronous request handling, automatic OpenAPI/Swagger documentation at `/docs`, and native integration with Pydantic v2 for compile-time and runtime type validation. Django includes heavy ORM and template engines unnecessary for a microservice, while Flask lacks native asynchronous handling and automatic schema generation."
  - *Question*: "How do you prevent unauthorized origins from querying the security API in production?"
  - *Answer*: "The backend enforces CORS restrictions via FastAPI `CORSMiddleware` reading allowed origins from environment configuration (`ALLOWED_ORIGINS`). Cross-origin requests from unauthorized web domains are rejected at the preflight stage, preventing cross-site scripting (XSS) or cross-site request forgery (CSRF) abuse."

---

## 17. NVD Ingestion Engine & Vulnerability Intelligence Router (`backend/app/nvd/` & `routers/cves.py`)

Milestone B2 introduces a dedicated National Vulnerability Database (NVD) mirror ingestion engine and lookup service, enabling instant enrichment of CVE findings (CVSS score, vector, CWEs, and CISA KEV exploitation flag).

### Function Walkthrough & Viva Defense Questions

#### 1. `validate_cve_id(cve_id: str) -> str` (`loader.py`)
- **Plain English**: Validates and normalizes CVE identifiers. Checks that the input matches `^CVE-\d{4}-\d{4,}$` (4-digit year, 4 or more sequence digits) regardless of casing or surrounding whitespace, returning uppercase `CVE-YYYY-NNNN`. Rejects invalid prefixes, truncated IDs, and SQL injection strings.
- **Viva Q&A**:
  - *Question*: "Why validate the CVE format with a strict regular expression before querying the database?"
  - *Answer*: "Strict input validation ensures that malformed inputs, path traversal, or SQL injection payloads are rejected with HTTP 422 before touching the persistence layer, adhering to fail-secure design."

#### 2. `resolve_feed_name(arg: str) -> str` (`loader.py`)
- **Plain English**: Enforces feed allow-listing. Maps numerical year strings (e.g., '2021') to 'CVE-2021', 'recent' to 'CVE-Recent', and 'modified' to 'CVE-Modified'. Rejects 'all' or unsupported values to prevent massive unconstrained downloads that could exhaust disk space.
- **Viva Q&A**:
  - *Question*: "Why reject the 'all' feed option in the loader?"
  - *Answer*: "Downloading every NVD year feed since 1999 creates hundreds of megabytes of compressed data and hundreds of thousands of rows, which would cause compute and network saturation. Restricting ingestion to specific years or 'recent' keeps the database lightweight and purpose-built."

#### 3. `pick_metric(metrics: dict) -> Tuple[score, severity, vector, version]` (`loader.py`)
- **Plain English**: Examines raw NVD metrics and selects the best CVSS score. Prioritizes CVSS v3.1, then v3.0, v4.0, and v2. Within a version, prefers 'Primary' (NVD official rating) over CNA secondary scores. Returns score, uppercase severity, vector string, and version tag.
- **Viva Q&A**:
  - *Question*: "How does the system reconcile multiple CVSS scores for the same vulnerability?"
  - *Answer*: "It applies a deterministic hierarchy: modern CVSS v3.1 is chosen first, and official NVD 'Primary' scores take precedence over third-party vendor assessments."

#### 4. `to_row(cve_item: dict) -> tuple` (`loader.py`)
- **Plain English**: Flattens a nested NVD JSON object into a 14-element database tuple. Selects the English description, extracts unique sorted CWE weakness IDs (e.g. 'CWE-502'), maps CISA KEV exploitation flags, and counts references.
- **Viva Q&A**:
  - *Question*: "Why flatten nested JSON into a single relational table rather than storing raw JSON blobs?"
  - *Answer*: "Flattened columns allow indexed SQL queries on status and severity, fast row lookups, and deterministic serialization into Pydantic models with zero runtime JSON unmarshaling overhead."

#### 5. `download_feed(feed_name, target_dir, timeout, base_url)` (`loader.py`)
- **Plain English**: Streams compressed `.json.xz` archives from the fixed GitHub release URL to an anchored path. Writes to a temporary `.tmp` file and renames it atomically upon completion to prevent corrupted partial downloads. Includes timeout and friendly exception mapping (offline, 404).
- **Viva Q&A**:
  - *Question*: "Why use an atomic file write (`.tmp` replace) during feed download?"
  - *Answer*: "If a network drop or process interruption occurs during download, writing directly to the target file leaves a corrupted archive. The temporary file pattern guarantees that the final filename only exists if the download finished completely."

#### 6. `parse_feed_archive(archive_path: Path) -> List[tuple]` (`loader.py`)
- **Plain English**: Opens an xz archive with `lzma`, decodes UTF-8 JSON, verifies that root contains the required `'cve_items'` list, and transforms each valid CVE entry into a database row tuple using `to_row`.
- **Viva Q&A**:
  - *Question*: "How does the loader handle corrupt xz or invalid JSON files?"
  - *Answer*: "It catches `lzma.LZMAError` and `json.JSONDecodeError` and wraps them in clean `ValueError` exceptions with actionable diagnostic messages, preventing unhandled runtime crashes."

#### 7. `init_db(db_path)` & `save_cves(rows, db_path)` (`repository.py`)
- **Plain English**: `init_db` creates the `cve` table and indices if absent. `save_cves` executes `INSERT OR REPLACE INTO cve ...` in a single transaction, ensuring that importing a feed multiple times is completely idempotent.
- **Viva Q&A**:
  - *Question*: "What makes the CVE ingestion process idempotent?"
  - *Answer*: "Using `INSERT OR REPLACE` with `id` as the primary key means re-running the loader updates existing records or inserts new ones without throwing unique constraint violations or creating duplicates."

#### 8. `get_cve(cve_id: str, db_path) -> Optional[CveDetail]` (`repository.py`)
- **Plain English**: Looks up a CVE record using parameterized SQL (`WHERE id = ?`). Opens SQLite in strict read-only URI mode (`?mode=ro`), preventing write locks and accidental mutations. Returns a typed `CveDetail` or `None`.
- **Viva Q&A**:
  - *Question*: "Why open SQLite with `?mode=ro` in the API lookup handler?"
  - *Answer*: "Read-only mode guarantees that API worker threads can never modify the database file, prevents file write locks from blocking concurrent readers, and enforces defense-in-depth against data tampering."

#### 9. `get_stats(db_path) -> NvdStats` (`repository.py`)
- **Plain English**: Computes database metrics: total CVE count, breakdown by CVSS severity, and total known exploited vulnerabilities (CISA KEV). Returns typed `NvdStats`.
- **Viva Q&A**:
  - *Question*: "How does the stats function handle cases where the database file has not been initialized yet?"
  - *Answer*: "It checks for file existence before connecting; if absent, it returns zeroed statistics without throwing exceptions, ensuring graceful system startup."

#### 10. `get_cve_by_id(cve_id: str) -> CveDetail` (`routers/cves.py`)
- **Plain English**: The FastAPI endpoint handler for `GET /api/cves/{cve_id}`. Validates ID format (raises 422 if invalid), queries the repository (raises 404 with guidance if not found), and returns the validated `CveDetail` response.
- **Viva Q&A**:
  - *Question*: "What is the distinction between returning HTTP 404 and HTTP 422 for a CVE query?"
  - *Answer*: "HTTP 422 indicates that the request was structurally invalid (e.g. wrong pattern or SQL injection payload), whereas HTTP 404 indicates a syntactically valid CVE ID that simply has not been loaded into the local database yet."

#### 11. CLI Functions: `cli_load`, `cli_lookup`, `cli_stats`, `main` (`__main__.py`)
- **Plain English**: Provides command-line access (`python -m app.nvd load 2021`, `lookup CVE-2021-44228`, `stats`). Catches errors and formats them cleanly to `stderr` with exit code 1.
- **Viva Q&A**:
  - *Question*: "Why provide both a CLI interface and a REST API for the NVD module?"
  - *Answer*: "The CLI is designed for pipeline automation and administrative tasks (e.g. nightly cron jobs loading 'recent' CVEs), while the REST API provides low-latency, read-only queries for the interactive dashboard."

---

## 18. Pipeline Runs & Security Gates View (`frontend/src/pages/pipeline-runs/`)

Milestone M3 implements the dedicated CI/CD execution audit page, visualizing runs (#42 down to #38 baseline), duration progression, gate-by-gate stage execution, and actionable developer advice for failed gates.

### Component Walkthrough & Viva Defense Questions

#### 1. `PipelineRunsPage.tsx`
- **Plain English**: Master controller component for the `/runs` route. Asynchronously hydrates execution logs via `runService.getRuns()` using `useAsync`. Manages loading skeletons, error retry recovery, and empty state fallbacks. Renders the top metric cards (5 runs, 100% fail-secure, production duration, compute saved), the Recharts duration area chart, the interactive runs table, and the academic fail-secure callout.
- **Viva Q&A**:
  - *Question*: "Why compute metrics like 'Compute Saved' dynamically from stage durations instead of hard-coding them?"
  - *Answer*: "Dynamic derivation guarantees data integrity across the platform. If stage durations change in the services layer, all timing delta calculations, charts, and viva metrics update automatically without manual synchronization."

#### 2. `PipelineRunsTable.tsx`
- **Plain English**: An accessible, interactive data table displaying pipeline runs. Features instant search filtering (across run ID, commit hash, branch name, or release label) and outcome pill toggles (All, Passed, Failed). Supports expandable sub-rows with keyboard accessibility (`Enter`/`Space`) and ARIA expanded state attributes.
- **Viva Q&A**:
  - *Question*: "Why default-expand runs #42 and #41 on initial page render?"
  - *Answer*: "Expanding #42 and #41 immediately presents the examiner with the core comparative contrast: a completely passed hardened release versus an early container CVE abort, demonstrating both ends of the policy-as-code spectrum without requiring extra clicks."

#### 3. `RunStageDetails.tsx`
- **Plain English**: Evaluates and renders the 6-stage execution pipeline for any selected run. Calculates stage status based on `run.failedStageIndex`: marking prior stages as Passed, the stopping stage as Failed (with red highlight and failure reason), and subsequent stages as Aborted/Skipped. For failed runs, embeds the root cause analysis and developer fix checklist. For passed run #42, displays keyless Cosign OIDC cryptographic signature and Kyverno admission provenance.
- **Viva Q&A**:
  - *Question*: "How does the UI represent downstream stages when an early gate fails?"
  - *Answer*: "Subsequent stages are marked with a dashed gray border, a minus icon, and '0s (Aborted)'. This visually reinforces the fail-secure principle: when Gitleaks fails at 12s, Docker build, Trivy, Cosign, and ZAP never execute, preserving runner resources and blocking compromised code."

#### 4. `FailSecureCallout.tsx`
- **Plain English**: An academic callout component summarizing the theoretical foundation of the project's gate sequence: ordering checks from fastest and cheapest (Gitleaks 12s) to slowest and most expensive (ZAP 190s). Explains runner minute savings and supply chain integrity guarantees.
- **Viva Q&A**:
  - *Question*: "Why sequence Gitleaks and SonarCloud before the container build and Trivy scan?"
  - *Answer*: "Cost and latency optimization. Detecting a committed secret takes 12 seconds in git diff analysis. Running Docker build and container vulnerability scans takes ~100 seconds. Failing fast on static flaws saves compute budget and avoids caching contaminated container layers."

#### 5. `runRemediationAdvice.ts`
- **Plain English**: Structured domain content repository providing concrete developer advice for failed runs #41 (Log4Shell CVE in dependencies), #40 (SQL injection vulnerability), and #39 (AWS secret key in config). Contains enforced gate rules, security impacts, step-by-step avoidance checklists, and viva defense notes.
- **Viva Q&A**:
  - *Question*: "Why include developer avoidance instructions directly inside the pipeline runs page?"
  - *Answer*: "Security gates without remediation guidance create developer friction. Providing exact manifest coordinates, tool flags, and secret rotation steps transforms security gates from obstructive blockers into educational guardrails."

---

## 19. Findings Catalog & Fix Checklist (`frontend/src/pages/findings/` & `fix-checklist/`)

Milestone M4 delivers the developer-facing remediation workflow: the searchable multi-tool Findings Catalog (`/findings`) with live NIST NVD intelligence modals, and the prioritized, persistent Remediation Fix Checklist (`/checklist`).

### Component Walkthrough & Viva Defense Questions

#### 1. `FindingsPage.tsx`
- **Plain English**: Master controller for the `/findings` route. Fetches the complete catalog of detected security findings across Trivy, Gitleaks, Checkov, SonarCloud, and OWASP ZAP via `findingService.getFindings()`. Features real-time multi-dimensional filtering: tool pills, severity dropdown (Critical, High, Medium, Low), status toggles (All, Open, Remediated), and full-text search across titles, rules, and file coordinates. Displays summary KPI statistics and mounts `CveDetailModal` when the user inspects any CVE finding.
- **Viva Q&A**:
  - *Question*: "Why separate findings by both security tool and severity rating?"
  - *Answer*: "Different tools represent distinct engineering disciplines: Gitleaks for secret hygiene, Checkov for infrastructure-as-code, SonarCloud for application SAST, Trivy for dependencies, and ZAP for dynamic DAST. Multi-dimensional filtering enables specialist developers to triage their domain quickly while respecting overall risk severity."

#### 2. `FindingCard.tsx`
- **Plain English**: Presentation card for each security finding. Displays accessible multi-modal badges (color, icon, text), tool tag, exact file location (`file:line`), and a two-column contextual breakdown: "Why it matters" and "Developer Fix Guidance". For container or dependency CVEs, renders an interactive "Inspect NVD Record" button.
- **Viva Q&A**:
  - *Question*: "Why provide 'Why it matters' and 'Developer Fix Guidance' directly on the card?"
  - *Answer*: "Vulnerability alerts frequently lack context, causing developers to misjudge risk or introduce ineffective fixes. Providing immediate impact analysis and exact code changes minimizes developer remediation time and reduces friction with security gates."

#### 3. `CveDetailModal.tsx`
- **Plain English**: An accessible overlay modal querying the local NIST NVD intelligence endpoint `GET /api/cves/{cve_id}` via `cveService`. Displays official NIST vulnerability details: CVSS v3.1 base score (e.g. 10.0 Critical) with colored meter, CVSS vector string, red CISA KEV alert banner with exploit addition date, CWE taxonomy badges, official vulnerability description, and reference counts. Includes a fallback link to the live NIST web portal.
- **Viva Q&A**:
  - *Question*: "Why integrate a live NVD lookup directly in the dashboard instead of just linking to an external website?"
  - *Answer*: "Querying our local 23,501-record NVD database via `GET /api/cves/{cve_id}` keeps developers in their audit workflow, prevents context switching, and surfaces critical CISA KEV active exploitation warnings instantly without relying on external internet connectivity during offline or air-gapped CI/CD environments."

#### 4. `FixChecklistPage.tsx`
- **Plain English**: Developer action center grouping findings into three urgency tiers: P0 Fix Now (Critical CVEs and leaked AWS credentials blocking Trivy/Gitleaks), P1 Fix Soon (SQL injection and privileged containers breaking SonarCloud/Checkov), and P2 Backlog (defense-in-depth hygiene like non-root users and missing HTTP headers). Provides interactive completion checkboxes, an animated percentage progress bar, a 'Show Open Only' filter, and a 'Reset to Defaults' action. State is safely persisted in `safeStorage` (localStorage with in-memory fallback).
- **Viva Q&A**:
  - *Question*: "Why organize the fix checklist into P0, P1, and P2 priority groups instead of a single flat list?"
  - *Answer*: "Triaging by pipeline impact aligns remediation with gate enforcement. P0 items immediately block CI/CD pipeline builds. P1 items prevent staging promotion due to high-risk code or IaC vulnerabilities. P2 items represent defense-in-depth hardening that can be scheduled across sprints without halting releases."

#### 5. Services: `findingService.ts` and `cveService.ts`
- **Plain English**: Transport-layer abstractions connecting the frontend to API contracts:
  - `findingService`: Exposes `getFindings()` and `getFindingById(id)` targeting `GET /api/findings` in live mode or typed mock findings in mock mode.
  - `cveService`: Exposes `getCveDetails(cveId)` targeting the live FastAPI endpoint `GET /api/cves/{cve_id}`.
- **Viva Q&A**:
  - *Question*: "Why use an abstracted services layer rather than calling `fetch` directly inside React components?"
  - *Answer*: "Abstracted service layers decouple UI presentation from network protocols. It allows seamless switching between static mock data for automated unit tests and real FastAPI/SQLite backend endpoints in production without changing a single line of component code."

---

## 20. Pipeline Stage Analysis View (`frontend/src/pages/stage-analysis/`)

Milestone M5 implements the per-tool deep dive audit page (`/stages`), delivering comprehensive technical visibility into all 7 security scanners (Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, and OWASP ZAP).

### Component Walkthrough & Viva Defense Questions

#### 1. `StageAnalysisPage.tsx`
- **Plain English**: Master controller for the `/stages` route. Asynchronously hydrates tool analysis records from `stageAnalysisService.getStageAnalysis()`. Supports direct URL deep-linking via the `?tool=` search parameter (e.g. `/stages?tool=Kyverno`). Manages tool selection state and renders the horizontal tab navigation, top metric cards, gate enforcement rule callouts, before-and-after visual bars, and prevention guidance.
- **Viva Q&A**:
  - *Question*: "Why support `?tool=` search parameters in the URL for the Stage Analysis page?"
  - *Answer*: "Deep-linking enables contextual cross-page navigation. For example, a developer inspecting an open Checkov IaC finding in the Findings catalog (`/findings`) can click a shortcut to jump directly to `/stages?tool=Checkov`, immediately revealing Checkov's gate rules, before/after statistics, and CIS benchmark prevention advice."

#### 2. `ToolTabNav.tsx`
- **Plain English**: Accessible horizontal tab navigation bar for all 7 pipeline tools. Formatted as an accessible tablist (`role="tablist"`) with tool icons, stage categories, and pass rate pill badges. Supports full keyboard navigation with `ArrowLeft`/`ArrowRight`, `Home`, and `End` keys.
- **Viva Q&A**:
  - *Question*: "Why display the historical gate pass rate directly on each tool's navigation tab?"
  - *Answer*: "Placing pass rates on the tab pills provides immediate macro-level health visibility. Examiners and lead engineers can quickly identify which stages encounter the highest developer friction (e.g. Checkov at 88.1% vs Gitleaks at 97.6%) without clicking through every tab."

#### 3. `ToolMetricsOverview.tsx`
- **Plain English**: 4-card quantitative indicator grid displaying:
  1. *Tracked Flaws Delta*: Baseline vs. remediated count with percentage reduction (e.g. `31 → 3`, `-90%`).
  2. *Historical Gate Pass Rate*: Percentage of CI runs passing this gate (e.g. `88.1%` across 42 runs).
  3. *Average Gate Latency*: Execution time in seconds or minutes (e.g. `12s`, `1m 40s`, `3m 10s`).
  4. *Critical Gate Blockers Resolved*: Count of severe vulnerabilities eradicated before deployment.
- **Viva Q&A**:
  - *Question*: "How does gate latency correlate with gate ordering in the CI/CD pipeline?"
  - *Answer*: "Fast static checks (Gitleaks at 12s, Checkov at 20s) execute early in the pipeline to fail fast. Slower dynamic checks (ZAP at 190s) execute exclusively on deployed staging environments, ensuring expensive compute minutes are never spent on code with basic static or container flaws."

#### 4. `GateRuleCallout.tsx`
- **Plain English**: Documents the exact automated pass/fail criterion enforced by the tool (e.g., *"Zero High or Critical severity Terraform or Kubernetes manifest misconfigurations against CIS benchmarks"*). Details the fail-secure abort mechanism and provides a direct link to view filtered findings in the Findings Catalog.
- **Viva Q&A**:
  - *Question*: "What does 'fail-secure' mean in the context of GateRail's automated gate rules?"
  - *Answer*: "Fail-secure ensures that any security gate failure causes the runner process to return a non-zero exit code (e.g. Exit 1), immediately aborting subsequent pipeline stages. Compromised, unencrypted, or unsigned artifacts are blocked from compilation, signing, and admission into production clusters."

#### 5. `ToolComparisonVisual.tsx`
- **Plain English**: Visual comparison component rendering colored comparison bars for baseline run #38 (red) and remediated run #42 (emerald for resolved issues, amber for tracked backlog). Explicitly illustrates that while Trivy, Gitleaks, and ZAP achieved 100% remediation, Checkov deliberately retains 3 non-blocking low/medium hygiene items in backlog.
- **Viva Q&A**:
  - *Question*: "Why does Checkov show 3 remaining flaws while other tools show 0?"
  - *Answer*: "This reflects realistic DevSecOps prioritization. Gates block Critical and High severity issues that pose active exploit risks. Lower-severity defense-in-depth items (such as read-only root filesystems) are tracked in the remediation backlog without unnecessarily delaying releases."

#### 6. `DeveloperPreventionCard.tsx`
- **Plain English**: Actionable developer education card containing:
  - *Common Developer Mistake*: Real-world developer habits that cause gate failures (e.g. committing `.env` files, using bloated base images, running root containers).
  - *How to Avoid*: Step-by-step engineering best practices (e.g. pre-commit hooks, distroless images, least-privilege securityContext).
  - *Academic Viva Defense Insight*: Theoretical rationale explaining why the tool was selected and its role in defense-in-depth.
- **Viva Q&A**:
  - *Question*: "Why incorporate developer prevention advice alongside automated gate enforcement?"
  - *Answer*: "Security gates without developer education lead to pipeline bypass workarounds. Providing immediate root cause analysis and prevention advice transforms security from an obstructive audit into continuous developer learning, shifting security left effectively."

#### 7. `stageAnalysisService.ts`
- **Plain English**: Service abstraction exposing `getStageAnalysis()` and `getToolAnalysis(toolName)` targeting `GET /api/stage-analysis` with typed mock fallback (`MOCK_STAGE_ANALYSIS`).

---

## 21. Runtime Policy Simulator & Admission Log (`frontend/src/pages/runtime-policy/`)

Milestone M6 implements the interactive Kyverno Runtime Policy Simulator and Cluster Admission Decision Log (`/policy`), bringing runtime Policy-as-Code (PaC) enforcement into the dashboard.

### Component Walkthrough & Viva Defense Questions

#### 1. `policyEvaluator.ts` (`frontend/src/utils/policyEvaluator.ts`)
- **Plain English**: Pure functional simulation engine completely decoupled from React state and network transport. Evaluates an in-memory `PodSimulationSpec` against 4 core Kyverno ClusterPolicy rules:
  1. `check-image-signature`: Requires a valid cryptographic Cosign signature.
  2. `restrict-image-registries`: Requires the container image to reside on an authorized private ECR registry (`*.dkr.ecr.*.amazonaws.com`).
  3. `require-non-root-user`: Enforces `runAsUser >= 10000` and `runAsNonRoot: true`.
  4. `disallow-privileged-containers`: Enforces `privileged: false` and `allowPrivilegeEscalation: false`.
  Also exports `generatePodManifestYaml()` to serialize any pod configuration into valid Kubernetes YAML.
- **Viva Q&A**:
  - *Question*: "Why implement the policy simulator as a pure TypeScript function rather than an API call to a backend?"
  - *Answer*: "Decoupling policy rules into a pure function enables instant, zero-latency feedback as users manipulate controls or select presets. It also makes the evaluation logic trivially testable with unit test runners without requiring a running Kubernetes cluster or backend network round-trip."

#### 2. `PolicySimulator.tsx`
- **Plain English**: Interactive UI component allowing users to construct and test Kubernetes Pod security contexts. Features:
  - 5 one-click preset configurations: Hardened Release, Unsigned Image, Public Docker Hub, Root Container (UID 0), and Privileged Pod.
  - Interactive controls: Registry selector, Cosign signature toggle, container UID selector (0, 1000, 10001), privileged checkbox, and privilege escalation checkbox.
  - Live admission decision banner: Emerald `ADMITTED` (with CheckCircle icon) or Red `REJECTED` (with XCircle icon and detailed rejection reason).
  - Rule-by-rule visual checklist: Displays PASS/FAIL pills with rule descriptions.
  - Collapsible Kubernetes Pod YAML preview with copy-to-clipboard functionality.
- **Viva Q&A**:
  - *Question*: "Why is container UID 0 rejected, and why does GateRail require UID >= 10000?"
  - *Answer*: "UID 0 is root inside the container. If a container breakout vulnerability occurs (e.g., CVE-2024-21626 in runc), an attacker operating as UID 0 in the container can compromise the host node as root. Enforcing non-root UID >= 10000 guarantees least privilege and prevents container-to-host privilege escalation."

#### 3. `AdmissionLogTable.tsx`
- **Plain English**: Searchable, filterable audit log displaying historical Kubernetes admission webhook decisions from `policyService.getPolicyDecisions()`. Features:
  - Outcome filter pills: `All`, `Allowed`, and `Blocked`.
  - Search input filtering across resource name, policy name, and decision reason.
  - Formatted timestamp, resource identifier, policy rule name, and enforcement engine pill.
- **Viva Q&A**:
  - *Question*: "What is the difference between Kyverno's `Enforce` mode and `Audit` mode?"
  - *Answer*: "`Enforce` mode blocks violating requests at admission time, returning an HTTP 403 Forbidden to `kubectl` or CI deployment pipelines. `Audit` mode permits the request to create the resource, but logs an AdmissionReview violation event. Teams typically begin in Audit mode during canary rollouts before switching to Enforce mode."

#### 4. `KyvernoVivaCallout.tsx`
- **Plain English**: Academic viva defense card summarizing the key architectural distinctions between Kyverno and OPA Gatekeeper:
  - *Kubernetes-Native CRDs*: Kyverno uses native Kubernetes declarative YAML (`ClusterPolicy`), whereas OPA Gatekeeper requires mastering a specialized domain language (Rego).
  - *Built-in Cosign OIDC Verification*: Kyverno natively integrates with Sigstore/Cosign for keyless GitHub OIDC container image signature and attestation verification.
  - *Mutating & Validating Webhooks*: Kyverno acts as both a validating and mutating admission webhook in `kube-apiserver`.
- **Viva Q&A**:
  - *Question*: "Why choose Kyverno over OPA Gatekeeper for Kubernetes admission control?"
  - *Answer*: "Kyverno requires zero domain-specific programming languages; policies are written in standard Kubernetes YAML CRDs that any platform engineer already understands. Furthermore, Kyverno provides out-of-the-box native support for keyless Cosign OIDC signature validation without external sidecars."

#### 5. `RuntimePolicyPage.tsx`
- **Plain English**: Master page assembling the 4 top KPI indicators (4 Active Policies, 80% Rejection Rate, 100% Enforce Mode, Keyless Cosign OIDC Attestation), interactive `PolicySimulator`, cluster `AdmissionLogTable`, and `KyvernoVivaCallout`. Handles loading skeletons, error boundaries, and empty states.

#### 6. `policyService.ts`
- **Plain English**: Service abstraction exposing `getPolicyDecisions()` and `getDecisionById(id)` targeting `GET /api/policy-decisions` with fallback to `MOCK_POLICY_DECISIONS`.

---

## 22. Compliance Evidence & Audit Registry (`frontend/src/pages/evidence/`)

Milestone M7 implements the official **Compliance Evidence & Audit Registry** view (`/evidence`), providing a central audit trail modeling Run #42. It delivers sample machine-readable pipeline reports (Gitleaks, Checkov, Trivy JSON, OWASP ZAP, SonarCloud quality-gate status, Cosign signature, and Kyverno policy report) and an interactive artifact inspector modal.

### Component Walkthrough & Viva Defense Questions

#### 1. `evidenceService.ts` (`frontend/src/services/evidenceService.ts`)
- **Plain English**: Service abstraction layer exposing `getEvidence()` and `getEvidenceById(id)` targeting `GET /api/evidence` with typed fallback to `MOCK_EVIDENCE`. Decouples UI components from network transport and allows seamless switching between static sample data and live FastAPI backend endpoints.
- **Viva Q&A**:
  - *Question*: "Why isolate evidence retrieval in a dedicated service rather than hardcoding artifacts in the view?"
  - *Answer*: "Decoupling evidence retrieval through `evidenceService` conforms to the layered frontend architecture. When connected to a live FastAPI backend with `VITE_USE_MOCK_DATA=false`, it streams pipeline artifacts without altering any presentation logic."

#### 2. `EvidenceOverviewCards.tsx`
- **Plain English**: 4-card quantitative indicator grid displaying:
  1. *Compliance Artifacts*: Total sample reports modeled for Run #42 (7 artifacts covering every tool).
  2. *Cryptographic Integrity*: Container image signing posture (100% keyless Cosign via GitHub OIDC & Rekor).
  3. *Supply Chain Standard*: SLSA framework rating aligned (SLSA Level 3 with non-falsifiable OIDC provenance).
  4. *Compliance Retention*: CI artifact & registry retention window (90 Days via GitHub Actions + ECR release tags).
- **Viva Q&A**:
  - *Question*: "What is the SLSA framework and why is SLSA Level 3 significant for this project?"
  - *Answer*: "Supply-chain Levels for Software Artifacts (SLSA) is a security framework to prevent supply chain tampering. SLSA Level 3 requires that the build platform is hardened, build definitions are source-controlled, and provenance metadata is non-falsifiable via OIDC identity tokens and transparency logs."

#### 3. `EvidenceTable.tsx`
- **Plain English**: Searchable and filterable data table listing all 7 sample compliance artifacts, clearly labeled as sample data for SHA-256 values and downloads. Features:
  - Real-time search across artifact names, tool scanners, file formats, and SHA-256 hashes.
  - Category filter pills: `All`, `Signatures`, `Container & Code Scans`, `IaC & Cloud`, `DAST Security`, and `Cluster Admission`.
  - Visual status badges (`Verified` in emerald, `Attested` in blue).
  - Sample SHA-256 labels and `sample-*` download banners.
  - Interactive row actions: "Inspect" (opens payload modal), "Copy Hash" (with visual copied state), and "Download" (`sample-*` file download).
- **Viva Q&A**:
  - *Question*: "Why export native JSON reports across Gitleaks, Checkov, Trivy, SonarCloud, and Kyverno?"
  - *Answer*: "Native JSON schemas preserve each tool's full schema details (Trivy CVE layers, Checkov failed resource checks, SonarCloud quality gate conditions, and Kyverno ClusterPolicy admission results) for direct FastAPI normalization and inspection."

#### 4. `ArtifactDetailModal.tsx`
- **Plain English**: Accessible modal dialog (`role="dialog"`) rendering metadata and sample payload previews (labeled explicitly as sample data). Includes formatted JSON/HTML code blocks, full Sample SHA-256 hash with 1-click copy, `Download Sample` button, and an academic note explaining audit significance. Keyboard-accessible via Escape key and backdrop dismissal.
- **Viva Q&A**:
  - *Question*: "Why is the raw payload preview important during an academic viva or security compliance audit?"
  - *Answer*: "Auditors and examiners inspect concrete machine-readable examples — keyless OIDC Fulcio/Rekor fields, Trivy JSON results, and Kyverno AdmissionReview structures — directly inside the UI."

#### 5. `SupplyChainVivaCallout.tsx`
- **Plain English**: Comprehensive academic defense card articulating:
  - *Non-Repudiation vs. Build Logs*: Why raw CI/CD logs can be tampered with, whereas keyless Cosign OIDC + Rekor signatures provide cryptographic non-repudiation.
  - *Decoupling CI Scans from Runtime Admission*: Why resource-intensive scanners (Trivy, Checkov) run in CI while Kyverno at runtime only verifies the lightweight signature, protecting `kube-apiserver` from latency or denial of service.
  - *Verifiable JSON & Rekor Provenance*: Combining JSON scan outputs with tamper-evident Rekor logs for transparent auditability without long-lived signing keys.

#### 6. `EvidencePage.tsx`
- **Plain English**: Master controller for the `/evidence` route. Asynchronously fetches evidence records using `useAsync`, manages modal open/close selection state, and renders responsive loading skeletons, error states, KPI cards, table, and viva defense callout.









---

## 23. End-to-End Verification, Contract Parity & Accessibility Hardening
- **Tailwind v4 Class-Based Dark Mode (`frontend/src/index.css`)**: Added `@custom-variant dark (&:where(.dark, .dark *));` so toggling `.dark` on `document.documentElement` activates every `dark:*` utility consistently alongside CSS custom properties.
- **Contract Drift Guard (`backend/tests/test_contract_drift.py`)**: Compiles and evaluates `frontend/src/services/mockData.ts` using Vite's local `esbuild` binary and asserts exact parity with `backend/app/data/sample_data.py` across KPIs, 6 stage durations, runs `#38`–`#42`, findings, policy decisions, evidence items, and stage analyses.
- **Keyboard Focus Restoration & Retry Hygiene (`CommandPalette.tsx`, `ErrorState.tsx`)**: `CommandPalette` captures `document.activeElement` when opened and restores focus when dismissed with `Escape`; `ErrorState` strips `?simulate=error` from browser history before invoking `onRetry()`.
- **Accessible Tables & Contrast (`LatestRunsCard.tsx`, `AdmissionLogTable.tsx`, `FindingsPage.tsx`, `ToolMetricsOverview.tsx`)**: Added keyboard-focusable `/runs` navigation links in `LatestRunsCard`, a sortable Decision header button in `AdmissionLogTable`, explicit switch labels (`aria-label`) in `PolicySimulator`, and WCAG AA-compliant small-text shades validated across all 42 `@axe-core/playwright` scans.
- **Automated Documentation Verification (`scripts/verify_docs.py`)**: Scans every Markdown file for broken relative links, hardcoded `file://` URLs, missing entries in `docs/00-INDEX.md`, and unfinished placeholder tokens.
- **Route-Level Code Splitting (`App.tsx`, `AppShell.tsx`)**: All 7 route pages are lazy-loaded with `React.lazy(...)` behind a shared `<Suspense>` boundary wrapping `<Outlet />` using `<SkeletonLoader />` as fallback, splitting the initial monolithic bundle (`941.28 kB`) into `index.js` (`313.35 kB` / `99.52 kB` gzip) plus per-route chunks.
