# Milestone B2 Review Pack: NVD CVE Lookup & Ingestion Engine

## 0. Project Status Audit & Honest State Report
- **`files.zip` Contents**: Legacy prototype design assets archived during Milestone M1 cleanup (`DESIGN_BRIEF.md`, `mission_control_reference.html`).
- **Imports of `frontend/src/data/missionControlData.ts`**: **Nobody**. Replaced entirely by `frontend/src/services/mockData.ts` and `frontend/src/types/models.ts`.
- **Honest Status of Prior Features**:
  - *Contrast fixes for transparent white text and vibrant gradients*: **HONESTLY DONE** (verified via 31 passing unit tests in `frontend/src/utils/__tests__/contrast.test.ts` achieving WCAG 2.1 AA >= 4.5:1).
  - *M2 Review Pack*: **NOT DONE** (missing `docs/review/M2-review.md`).
  - *Screenshots in `docs/screenshots/`*: **NOT DONE** (directory contains only `.gitkeep`).
  - *M3 (Pipeline Runs view)*: **NOT DONE** (`frontend/src/pages/PipelineRuns/PipelineRunsPage.tsx` renders `PlaceholderEmptyState`).

---

## 1. Milestone Goal
Build a robust, offline-capable NVD CVE ingestion engine and REST API lookup router (`GET /api/cves/{cve_id}`) in `backend/app/nvd/` and `backend/app/routers/cves.py` without frontend changes. Download, validate, decompress, and index official NVD compressed JSON feeds into an anchored SQLite database with strict input validation, parameterized queries, and read-only connection security.

---

## 2. Git Commit Reference
- **Pending Commit**: `feat: implement NVD CVE lookup, SQLite ingestion engine and CLI for milestone B2`
- **Prior Commits**: `1ab42d3` (Housekeeping: mock register restoration), `365f54c` (Milestone B1).

---

## 3. Files Changed and One-Line Purpose
- `backend/app/config.py`: Anchored NVD data directory (`backend/data/nvd`) and SQLite database path.
- `backend/app/nvd/__init__.py`: Package export interface for NVD loader, schemas, and repository.
- `backend/app/nvd/schemas.py`: Pydantic models for `CveDetail`, `CvssInfo`, `KnownExploitedInfo`, and `NvdStats`.
- `backend/app/nvd/loader.py`: Feed download (atomic tempfile), allow-listing, xz decompression, CVSS hierarchy, and row conversion.
- `backend/app/nvd/repository.py`: SQLite schema creation, idempotent row persistence, read-only parameterized query, and stats.
- `backend/app/nvd/__main__.py`: CLI tool supporting `load`, `lookup`, and `stats` commands.
- `backend/app/routers/cves.py`: FastAPI endpoint `GET /api/cves/{cve_id}` with strict regex validation (422) and 404 handling.
- `backend/app/main.py`: Registered CVE lookup router under `/api`.
- `backend/tests/test_nvd.py`: 41 automated tests for metric selection, decompression, repository, CLI, and API endpoint.
- `backend/requirements.txt`: Added approved dev dependency `pytest-cov==6.0.0`.
- `.gitignore`: Anchored `/backend/data/` rule to ignore local SQLite database and downloaded feed archives.
- `docs/03-SYSTEM-ARCHITECTURE.md`: Added `GET /api/cves/{cve_id}` endpoint status and matching TypeScript interface.
- `docs/05-FOLDER-STRUCTURE.md`: Documented `app/nvd/` package, cves router, test file, and gitignored data path.
- `docs/06-CODE-EXPLANATION.md`: Walkthrough of all 11 NVD functions in plain English with viva defense Q&A.
- `docs/07-DEVELOPMENT-LOG.md`: Added entry `[DL-020]` documenting Milestone B2 deliverables.
- `docs/08-DEPENDENCIES.md`: Documented `pytest-cov` version, license, and justification.
- `docs/09-MOCK-DATA-REGISTER.md`: Documented NVD as a real external reference dataset with official attribution.
- `docs/10-TEST-CASES-AND-RESULTS.md`: Detailed test register for all 53 backend and 73 frontend tests.
- `docs/00-INDEX.md`: Updated milestone status table marking B2 as Completed.
- Removed: `backend/scripts/nvd_loader.py` (superseded prototype).

---

## 4. Key Architectural Decisions & Deviations
1. **Anchored Path Resolution**: All paths resolve from `settings.nvd_data_dir` in `app/config.py` (default `backend/data/nvd`), eliminating working directory fragility.
2. **Read-Only SQLite for API Queries**: Handlers connect via `file:...nvd.sqlite?mode=ro`, guaranteeing zero write locks and complete data immutability during dashboard requests.
3. **Strict ID & Feed Whitelisting**: Refuses `'all'` and non-year feeds; validates CVE IDs with `^CVE-\d{4}-\d{4,}$` to reject SQL injection and malformed inputs with HTTP 422.

---

## 5. Verification Output Summary

### Raw Pytest and Coverage Output (Last 25 Lines):
```text
Name                            Stmts   Miss  Cover   Missing
-------------------------------------------------------------
app\__init__.py                     0      0   100%
app\config.py                      20      1    95%   30
app\data\__init__.py                2      0   100%
app\data\sample_data.py            15      0   100%
app\main.py                        17      1    94%   53
app\models\__init__.py              2      0   100%
app\models\schemas.py             119      0   100%
app\nvd\__init__.py                 4      0   100%
app\nvd\__main__.py                79      1    99%   117
app\nvd\loader.py                 118     12    90%   96, 186-194, 197, 203, 223
app\nvd\repository.py              62      4    94%   90-92, 147-148
app\nvd\schemas.py                 25      0   100%
app\routers\__init__.py             0      0   100%
app\routers\cves.py                17      0   100%
app\routers\evidence.py             8      0   100%
app\routers\findings.py             8      0   100%
app\routers\health.py               7      0   100%
app\routers\policy.py               8      0   100%
app\routers\runs.py                14      0   100%
app\routers\stage_analysis.py       8      0   100%
app\routers\summary.py              7      0   100%
-------------------------------------------------------------
TOTAL                             540     19    96%

53 passed, 1 warning in 0.59s
```

### Tests Summary & Exclusions:
- **Total Tests Added**: 41 tests in `test_nvd.py` covering metric selection, row building, input validation, decompression, repository, CLI, and API endpoints.
- **Skipped / Weakened / Deleted**: **NONE**. All 53 tests ran and passed (including `test_cve_real_data_2021_log4shell` verified against the real 2021 SQLite database).
- **Frontend Regression**: All 73 frontend tests across 15 Vitest suites pass cleanly; zero frontend files changed.

