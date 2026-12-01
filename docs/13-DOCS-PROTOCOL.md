# Documentation Protocol (one-time migration, then permanent rules)

## In one sentence
This protocol ensures every project document lives in one clear place under `docs/`, stays synchronized via the update matrix, and stays easy to verify automatically.

## Who this is for
- Developers and AI agents making changes to code, tests, dependencies, or documentation.
- Project reviewers verifying that docs accurately reflect what is built in the repository.

## The simple explanation
Instead of piling all notes into a single messy file, GateRail stores each topic (architecture, folder inventory, tests, dependencies, glossary, user guide) in one numbered file (`NN-UPPER-KEBAB.md`). Whenever code changes, the update matrix tells you exactly which document to update so nothing drifts out of date.

## The details

### Goal
All documentation lives in ONE folder, `docs/`, with ONE file per purpose. Nothing important is buried in chat or in one giant file.

## Target structure
```
README.md                      (repo root, convention: setup on Windows and a link to docs/00-INDEX.md)
AGENTS.md                      (repo root, 5-line stub: "Read docs/01-AGENT-INSTRUCTIONS.md and follow it")
docs/
  00-INDEX.md                  map of every document with one line each and its update trigger
  01-AGENT-INSTRUCTIONS.md     rules for the agent: scope guard, documentation protocol, code standards, review pack
  02-PROJECT-BRIEF.md          what the project is, scope, tools, pages, sample data
  03-SYSTEM-ARCHITECTURE.md    the whole system, with Mermaid diagrams
  04-DESIGN-SYSTEM.md          tokens, components, interactions, contrast table (merge of the design briefs)
  05-FOLDER-STRUCTURE.md       what every folder and file contains
  06-CODE-EXPLANATION.md       how each module and component works and why
  07-DEVELOPMENT-LOG.md        append-only history (DL-001 onward)
  08-DEPENDENCIES.md           every package, version, purpose and reason chosen
  09-MOCK-DATA-REGISTER.md     every dummy dataset and its future real source
  10-TEST-CASES-AND-RESULTS.md master test register for backend and frontend suites
  13-DOCS-PROTOCOL.md          permanent documentation rules and templates
  design/                      reference screenshots and design briefs
  screenshots/                 milestone screenshots
  review/                      short review packs (M{n}-review.md)
```
README.md and AGENTS.md stay at the repo root because GitHub and the agent tooling look for them there. They only point into docs/.

## One-time migration (do this first)
1. `git mv docs/DEVELOPMENT_LOG.md docs/07-DEVELOPMENT-LOG.md` (keeps history). Do NOT edit or delete earlier entries.
2. Move the dependency table out of the log into `08-DEPENDENCIES.md` and the file index into `05-FOLDER-STRUCTURE.md`. Leave a one-line pointer in the log.
3. Move the content of the current AGENTS.md into `01-AGENT-INSTRUCTIONS.md`, then replace the root AGENTS.md with the 5-line stub.
4. Create the other files (02, 03, 04, 06, 09, 00) from what already exists plus the templates below.
5. Fix every internal link and every reference to the old paths.
6. Add a new log entry (type Change) recording the restructure, why it was done, and the old-to-new path map. Commit: `docs: restructure documentation into docs/`.

## Update matrix (every task, before finishing)
| Event | Update |
|---|---|
| Any task | 07 (new entry) |
| File created, moved or deleted | 05 |
| Component, hook, service or function added or changed | 06 |
| Package added, removed or upgraded | 08 |
| Architecture, API or data flow changed | 03 |
| Token, component style or interaction changed | 04 |
| Mock data added or replaced by real data | 09 |
| Scope or rules changed (only with my approval) | 01, 02 |
| A document is added | 00 |

07 is append-only. The other files are living documents: keep them current and put "Last updated: milestone, commit hash" at the top.

## Templates
**06-CODE-EXPLANATION.md, one section per module or component:**
Purpose, where it is used, inputs (props or arguments), data source, how it works (numbered steps), why it was built this way (alternatives rejected), accessibility notes, tests that cover it, one likely viva question with a short answer. Write for a student who must defend it.

**05-FOLDER-STRUCTURE.md:** a tree of the repo, then a table with one row per folder and per important file: path, what it contains, why it exists.

**03-SYSTEM-ARCHITECTURE.md:** Mermaid diagrams for (a) the full DevSecOps pipeline and where the dashboard fits, (b) the frontend layers (pages, components, hooks, services, mock or real API), (c) data flow from scanner reports to the dashboard, plus the API contract table (GET /api/summary, /api/runs, /api/runs/{id}, /api/findings, /api/policy-decisions, /api/evidence, /api/stage-analysis). Mark every part as "Implemented" or "Planned".

**09-MOCK-DATA-REGISTER.md:** a table: dataset, file, used by (pages and components), future real source (for example "Trivy JSON report via backend"), status (Mock or Real), date replaced. Update it whenever a dataset moves from mock to real.

## Review pack
At the end of every milestone, create `docs/review/M{n}-review.md` (150 lines at most): goal, commit hash, files changed with a one-line purpose, key decisions and deviations, results of type-check, lint, tests and build, npm audit summary, and anything uncertain. No source code.

## How to check it yourself
Run the automated link, index, and placeholder checker from the repository root:
```powershell
.\backend\.venv\Scripts\python.exe scripts/verify_docs.py
```

## Key terms
`Single Source of Truth`, `Update Matrix`, `NN-UPPER-KEBAB.md`, `Review Pack`, `Append-Only Log`.

## Where to go next
- Browse the full file index in [`00-INDEX.md`](00-INDEX.md).
- Look up project terminology in [`11-GLOSSARY.md`](11-GLOSSARY.md) or UI walkthroughs in [`12-USER-GUIDE.md`](12-USER-GUIDE.md).
