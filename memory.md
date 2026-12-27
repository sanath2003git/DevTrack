# Project Memory

> This is the living project memory for DevTrack.
>
> Update this document after every significant development task, verified milestone, architectural decision, or important bug fix.
>
> Never mark work as completed unless it has actually been implemented and verified.

## 1. Project Information

- **Project Name:** DevTrack
- **Project Type:** Developer Task and Project Management System
- **Project Status:** Phase 0 — Repository and Project Setup (Current phase; Phase 0 completion remains unverified while Phase 1 foundation progress has advanced substantially and awaits final verification)
- **Technology Stack:** MERN (MongoDB, Express.js, React.js, Node.js)
- **Repository:** https://github.com/sanath2003git/DevTrack
- **Repository Visibility:** Public
- **Development Environment:** Visual Studio Code
- **Version Control:** Git and GitHub Desktop
- **Mandatory AI Extension:** Code0 by Frigga Cloud
- **Assessment Deadline:** 18 December 2026, 3:05 PM IST

## 2. Current Status

- **Current Phase:** Phase 0 — Repository and Project Setup (unverified items remain; Phase 1 has not officially been closed or promoted until Phase 0 and all Phase 1 acceptance criteria are satisfied)
- **Current Development Stage:** Phase 0 wrap-up pending; Phase 1 frontend foundation, local MongoDB backend startup, `/api/health`, and temporary Mongoose model validation verified; MongoDB Atlas connectivity, post-layering styling inspection, and runtime CORS verification remain pending
- **Last Updated:** 2026-12-27
- **Overall Health:** Phase 0 unverified; Phase 1 substantially implemented and locally verified against local MongoDB; MongoDB Atlas connectivity unresolved; automated test suites not installed or verified

The GitHub repository has been created and cloned locally.

The product requirements document has been created, committed, and pushed.

All six root project context documents, `AGENTS.md`, and `docs/CODE0_USAGE.md` exist locally, along with root `.gitignore`, `client/.gitignore`, and `server/.gitignore` (remote push/public accessibility status of files other than `PRD.md` and Code0 VS Code extension availability remain unverified). Phase 1 frontend foundation work (Tailwind CSS v4 via Vite plugin, `@layer base` reset rules, React Router DOM, Axios service, `.env.example` templates, and `components/dashboard/`) is implemented, with build, lint, dev server startup, and manual route navigation reported passing. Backend startup against **local MongoDB**, `/api/health`, and temporary Mongoose validation for all four models are reported passing, and `cors({ origin: clientUrl, credentials: true })` is now configured. Phase 1 is **not** marked complete because MongoDB Atlas connectivity remains unresolved, styling inspection after the `@layer base` change and credentialed cross-origin CORS runtime testing have not been performed, and standing Phase 0/Phase 1 items remain open.

## 3. Completed Work

### Repository Setup

- [x] Created public GitHub repository named `DevTrack`.
- [x] Cloned the repository using GitHub Desktop.
- [x] Created the initial local project workspace.

### Project Documentation

- [x] Created `PRD.md`.
- [x] Committed `PRD.md`.
- [x] Pushed `PRD.md` to GitHub.

### Product Decisions

- [x] Selected DevTrack as the project.
- [x] Defined the target audience as individual developers and small development teams.
- [x] Selected the MERN stack.
- [x] Defined the core product features.
- [x] Established an incremental development approach.

### Partial Phase 1 Progress — Frontend Foundation

*(Recorded as Phase 1 foundation progress while Phase 0 remains open and Phase 1 is not yet closed.)*

- [x] DevTrack frontend shell and dashboard placeholder implemented (`client/src/App.jsx`, `client/src/pages/DashboardPage.jsx`).
- [x] Sidebar and top navigation implemented (`client/src/components/layout/Sidebar.jsx`, `client/src/components/layout/TopNavigation.jsx`).
- [x] Dark-first styling and CSS design tokens retained (`client/src/index.css`, `client/src/App.css`).
- [x] Tailwind CSS v4 configured through the Vite plugin (`@tailwindcss/vite` and `tailwindcss` `^4.3.5` in `client/package.json`, registered in `client/vite.config.js`, `@import "tailwindcss";` and `@theme inline` `--color-dt-*` / `--shadow-dt-*` token mappings in `client/src/index.css`).
- [x] Global reset/base rules moved into Tailwind `@layer base` in `client/src/index.css`. *(Latest styling inspection after the CSS layering change has NOT been performed.)*
- [x] React Router DOM configured (`react-router-dom` `^7.18.8`, `<BrowserRouter>` in `client/src/main.jsx`, nested `<AppLayout />` routes in `client/src/App.jsx` for `/`, `/projects`, `/tasks`, `/activity`, and `/settings`, with `*` redirecting to `/`).
- [x] Browser navigation through `/`, `/projects`, `/tasks`, `/activity`, and `/settings` (and unknown-route redirect to `/`) manually checked and reported working.
- [x] Axios service created (`axios` `^1.23.0`, `client/src/services/api.js`) with `VITE_API_URL` fallback (`http://localhost:5000/api`) and `withCredentials: true`.
- [x] Environment templates created with safe placeholder values (`client/.env.example`, `server/.env.example`).
- [x] Reusable layout components and placeholder pages added (`client/src/components/layout/AppLayout.jsx`, `client/src/components/common/Icon.jsx`, `client/src/pages/PlaceholderPage.jsx`).
- [x] Full documented frontend folder structure created (`components/common/`, `components/layout/`, `components/dashboard/`, `components/projects/`, `components/tasks/`, `pages/`, `context/`, `hooks/`, `services/`, `utils/`).
- [x] Existing npm `package-lock.json` files preserved (`client/package-lock.json`, `server/package-lock.json`); `client/pnpm-lock.yaml` added.
- [x] Frontend production build and lint passed after the Phase 1 changes (reported verified; not re-run during this documentation update).
- [x] Frontend development server started successfully (reported verified; not re-run during this documentation update).
- [x] `App.css` import present in `client/src/App.jsx` (reported by user as previously missing and fixed; prior diff not independently inspected in this session).
- [x] Earlier browser screenshot reported by user confirming that styling rendered correctly before the `@layer base` change (screenshot not independently inspected in this session).

### Partial Phase 1 Progress — Backend and Local Database Verification

*(Recorded as verified against **local MongoDB** only — MongoDB Atlas connectivity and full Phase 1 closure remain pending.)*

- [x] Backend Mongoose schema files inspected and aligned with `architecture.md`:
  - `User` (`server/src/models/User.js`) — `name`, `email` (unique, lowercase, trim, regex validation), `password`, `timestamps: true`. *(Note: `password` does not yet have `select: false`.)*
  - `Project` (`server/src/models/Project.js`) — `name`, `description`, `owner` (`ObjectId` ref `User`), `members` (`[ObjectId]` ref `User`), `status`, `deadline`, `timestamps: true`.
  - `Task` (`server/src/models/Task.js`) — `title`, `description`, `project` (`ObjectId` ref `Project`), `createdBy` (`ObjectId` ref `User`), `assignedTo` (`ObjectId` ref `User`), `status` enum, `priority` enum, `dueDate`, `timestamps: true`.
  - `Activity` (`server/src/models/Activity.js`) — `project` (`ObjectId` ref `Project`), `user` (`ObjectId` ref `User`), `task` (`ObjectId` ref `Task`), `action` enum (7 actions), `details`, `timestamps: { createdAt: true, updatedAt: false }`.
- [x] Schema metadata verification previously performed for specific fields and references (reported by user).
- [x] Backend startup succeeded using **local MongoDB**, and MongoDB connected successfully (reported verified; not re-run during this documentation update).
- [x] `GET /api/health` returned the documented successful response (reported verified; not re-run during this documentation update).
- [x] Temporary Mongoose validation checks passed for all four models (`User`, `Project`, `Task`, `Activity`), including valid/invalid fields and populated references (reported verified).
- [x] Temporary validation records and validation script cleaned up (reported completed).
- [x] Backend CORS configuration updated to include `credentials: true` while preserving the existing `clientUrl` origin (`server/src/app.js` line 9: `cors({ origin: clientUrl, credentials: true })`); Axios client retains `withCredentials: true` (`client/src/services/api.js` line 5).
- [ ] **Unverified / pending:** Styling inspection after the `@layer base` CSS layering change.
- [ ] **Unverified / pending:** Credentialed cross-origin CORS runtime testing.
- [ ] **Unresolved:** MongoDB Atlas connectivity (still fails with `{ name: 'Error', code: 'ECONNREFUSED' }`; local MongoDB is currently the verified development database).

### Build Verification (`2026-12-26` — Historical Baseline)

*(Ran prior to installing Tailwind CSS v4, React Router DOM, and Axios; preserved as historical record.)*

- [x] Command run: `corepack pnpm@10.6.5 --dir client run build`
- [x] Exit code: `0`
- [x] Vite version: `8.4.4`
- [x] Modules transformed: `23`
- [x] Build duration: `438ms`
- [x] Output assets generated under `client/dist/`: `index.html` (`0.53 kB`), `assets/index-CrZ0paEc.css` (`12.85 kB`), `assets/index-BW81gnmr.js` (`227.77 kB`).
- [x] Non-blocking warning observed: `pnpm` logged `EPERM: operation not permitted` while reading `[local npm configuration path]`.

Note: Automated test suites (Vitest, Supertest, React Testing Library), post-layering visual styling inspection, credentialed cross-origin CORS runtime checks, and MongoDB Atlas connectivity have **not** been verified.

## 4. Documentation Status

| Document | Purpose | Status |
|---|---|---|
| `PRD.md` | Product requirements | Created and pushed |
| `architecture.md` | Technical architecture | Exists locally (commit/push status not verified; contains known mismatches — see Section 10) |
| `rules.md` | AI coding rules | Exists locally (commit/push status not verified) |
| `phases.md` | Development roadmap | Exists locally; Phase 0 and Phase 1 checkboxes synchronized (`2026-12-27`; remote push status not verified) |
| `design.md` | Design system | Exists locally (commit/push status not verified) |
| `memory.md` | Project memory | Exists locally; updated with Phase 1 frontend foundation, local MongoDB verification, and remaining limitations (`2026-12-27`) |
| `AGENTS.md` | Antigravity agent instructions | Exists locally (added `2026-12-26`; commit/push status not verified) |
| `docs/CODE0_USAGE.md` | AI usage evidence | Exists locally (`2026-12-26` snapshot; predates the `2026-12-27` Phase 1 updates; documents 5 Code0 activities with Activity 1 marked incomplete/unchecked; remote push status not verified) |

Update each status only after verifying the actual file and repository state.

## 5. Current Product Scope

### Core Features

The planned application includes:

1. User registration and authentication.
2. Dashboard with project and task statistics.
3. Project creation and management.
4. Task creation and management.
5. Task status management.
6. Task priority management.
7. Task search and filtering.
8. Project deadlines and task due dates.
9. Basic project collaboration.
10. Activity tracking.

### Task Statuses

- Todo
- In Progress
- In Review
- Completed

### Task Priorities

- Low
- Medium
- High
- Urgent

### Target Users

- Individual developers managing their own projects.
- Small development teams collaborating on shared projects.

The application should be useful for individual developers without requiring team collaboration.

## 6. Technology Decisions

The approved technology direction is:

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Language | JavaScript ES Modules |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| HTTP Client | Axios |
| Authentication | JWT and bcrypt |
| API Testing | Postman |

### Important Constraints

- Use the MERN stack.
- Use JavaScript, not TypeScript.
- Keep frontend and backend separate.
- Use MongoDB with Mongoose.
- Follow the approved architecture.
- Do not introduce unapproved dependencies.
- Keep the implementation understandable and maintainable.

## 7. Important Architecture Decisions

### Decision 1 — MERN Stack

- **Decision:** Use MongoDB, Express.js, React.js, and Node.js.
- **Reason:** The assessment requires a functional MERN application.
- **Impact:** All application functionality must use this stack.

### Decision 2 — React with Vite

- **Decision:** Use React.js with Vite.
- **Reason:** Provides a straightforward frontend development environment.
- **Impact:** Frontend code will live inside `client/`.

### Decision 3 — JavaScript ES Modules

- **Decision:** Use JavaScript throughout the application.
- **Reason:** Maintain one consistent language and avoid unnecessary TypeScript complexity.
- **Impact:** Do not create `.ts` or `.tsx` files.

### Decision 4 — Express REST API

- **Decision:** Use Express.js for backend APIs.
- **Reason:** Separates frontend presentation from backend business logic.
- **Impact:** Backend routes follow the documented REST API structure.

### Decision 5 — MongoDB and Mongoose

- **Decision:** Use MongoDB with Mongoose.
- **Reason:** Provides document-based storage and schema validation.
- **Impact:** Database models are maintained in the backend.

### Decision 6 — JWT Authentication

- **Decision:** Use JWT with bcrypt password hashing.
- **Reason:** Provides authentication for protected API operations.
- **Impact:** Authentication and authorization must be enforced by the backend.

### Decision 7 — Dark-First Design

- **Decision:** Use a modern dark developer SaaS visual style.
- **Reason:** Establishes a consistent professional interface.
- **Impact:** Follow the tokens and component rules in `design.md`.

## 8. Current Development Progress

| Phase | Description | Status |
|---|---|---|
| Phase 0 | Repository and project setup | In progress — Current phase (root docs, `.gitignore`, and `docs/CODE0_USAGE.md` exist locally; Code0 VS Code availability and remote commit/push verification remain pending) |
| Phase 1 | Application foundation and database | Substantial progress — NOT closed (frontend foundation, build/lint/dev server, route navigation, local MongoDB startup, `/api/health`, and temporary Mongoose model validation verified; Atlas connectivity, post-layering styling inspection, and runtime CORS verification pending) |
| Phase 2 | Authentication and authorization | Not started |
| Phase 3 | Project management | Not started |
| Phase 4 | Task management | Not started |
| Phase 5 | Dashboard and integration | Not started |
| Phase 6 | Testing and security | Not started |
| Phase 7 | Documentation and assessment | Not started |
| Phase 8 | Deployment | Optional |

Do not advance a phase until its definition of done in `phases.md` has been satisfied.

## 9. Current Next Steps

### Unverified Phase 0 Requirements (Current Phase)

1. Confirm commit/push status of all six context documents, `AGENTS.md`, `docs/CODE0_USAGE.md`, and updated documentation to the public GitHub repository (and confirm public accessibility).
2. Verify Code0 extension installation and availability in VS Code.
3. Review overall repository structure before closing Phase 0.

### Remaining Phase 1 Verification & Follow-Up Items

1. Inspect frontend styling visually after moving global reset/base rules into Tailwind `@layer base`.
2. Runtime-test credentialed cross-origin CORS behavior (`server/src/app.js` `credentials: true` with `client/src/services/api.js` `withCredentials: true`).
3. Resolve MongoDB Atlas connectivity (currently unresolved `{ name: 'Error', code: 'ECONNREFUSED' }`; local MongoDB is the verified development database) and verify against Atlas if required to close Phase 1.
4. Resolve pending backend foundation details before production/Phase 2: `morgan` in `devDependencies` (`server/package.json`), `"main": "index.js"` entry mismatch, `User.password` missing `select: false`, and the `bcrypt` vs. `bcryptjs` discrepancy (requires explicit approval).
5. Decide on a single package manager/lockfile strategy for `client/` (`client/package-lock.json` is stale vs. `client/pnpm-lock.yaml`).
6. Confirm all Phase 1 acceptance criteria in `phases.md` (and Phase 0 prerequisites) before marking Phase 1 complete.

## 10. Known Issues and Risks

### Current Issues

- **Phase 0/repo mismatch:** Phase 0 remains the current phase with unverified items (Code0 VS Code check and remote GitHub push/public accessibility verification), while Phase 1 frontend and local backend/database foundation items are now largely implemented and verified locally.
- **Assessment deadline passed (for review):** `memory.md` and `phases.md` record `18 December 2026, 3:05 PM IST`, which has passed as of `2026-12-27`. Flagged for user review; deadline left unchanged.
- **MongoDB Atlas connectivity unresolved:** Backend startup fails against Atlas with `{ name: 'Error', code: 'ECONNREFUSED' }` (Node.js `dns.getServers()` reports `127.0.0.1` while Windows SRV and TCP `27017` checks succeed). Local MongoDB is currently the verified development database.
- **Post-layering styling inspection pending:** Browser route navigation was manually checked, but visual styling inspection after moving global reset/base rules into Tailwind `@layer base` (`client/src/index.css`) has **not** been performed.
- **Credentialed CORS runtime test pending:** `server/src/app.js` now sets `credentials: true` alongside Axios `withCredentials: true`, but cross-origin credentialed requests have **not** been runtime-tested.
- **Backend foundation details still open:** `morgan` (`^1.12.1`) remains in `devDependencies` though unconditionally imported in `server/src/app.js`; `server/package.json` `"main"` is `"index.js"` instead of `"src/server.js"`; `User.password` lacks `select: false`.
- **No automated tests verified:** Automated test suites (Vitest, Supertest, React Testing Library) are not installed or verified.
- **Password hashing dependency mismatch:** `architecture.md` and `memory.md` specify `bcrypt`, while `server/package.json` currently has `bcryptjs` (`^3.0.3`). Do not change dependencies or auth implementation without explicit approval.
- **Vite version detail:** `client/package.json` declares `"vite": "^8.4.3"`, the historical `2026-12-26` build used Vite `8.4.4`, and the new `client/pnpm-lock.yaml` resolves `vite` to `8.4.6`.
- **Dual lockfiles in `client/`:** Both the preserved npm `client/package-lock.json` (now stale relative to `client/package.json`) and the newly generated `client/pnpm-lock.yaml` exist in `client/`, while `server/` uses `server/package-lock.json`. Mixing npm and pnpm previously triggered a pnpm `node_modules/.ignored` relocation warning (low local tooling risk; ignored by Git).
- **Non-blocking `.npmrc` warning:** During the `2026-12-26` pnpm build, `EPERM` occurred while reading `[local npm configuration path]`; it did not fail the build.
- **Documentation drift:** `architecture.md` Section 15 lists root `.env.example` (vs. `server/.env.example` in Section 6 and the actual `client/.env.example` + `server/.env.example` files) and root `package.json` (absent). `design.md` Section 16 examples use `bg-primary` rather than the `--color-dt-*` token namespace in `client/src/index.css`.
- **Minor frontend follow-ups:** `Sidebar.jsx` uses `<button onClick>` + `useNavigate()` instead of semantic `<NavLink>`, and displays a hardcoded `0` Tasks badge while data is not connected.

### Project Risks

- Limited assessment development time.
- Potential scope expansion.
- Incomplete implementation of optional collaboration features.
- Authentication cookie and CORS configuration complexity.
- Insufficient time for automated testing if implementation is delayed.

### Risk Management

- Prioritize MUST features.
- Complete one phase at a time.
- Avoid unnecessary dependencies.
- Verify each feature before continuing.
- Keep optional features out of the critical development path.
- Prioritize a working local demonstration over optional deployment.

## 11. Failed Approaches

No failed implementation approaches have been recorded yet.

Record genuine failed approaches here as development progresses.

For each entry, document:

- **Attempted:** What was tried.
- **Problem:** Why it did not work.
- **Resolution:** What replaced it.
- **Lesson:** What should be avoided in future development.

Do not invent failures or technical history.

## 12. Code0 Usage Tracking

The assessment requires evidence of 3–5 genuine development activities where Code0 contributed.

Record actual activities in:

`docs/CODE0_USAGE.md`

Each activity should include:

1. Development task.
2. Code0 suggestion or implementation.
3. Changes made.
4. Independent verification performed.
5. Final outcome.

Do not claim Code0 was responsible for work that was not actually performed using Code0.

## 13. Important AI Instructions

Every AI coding session must:

1. Read all six context documents.
2. Inspect existing code before making changes.
3. Check the current phase in this file.
4. Follow the approved architecture and coding rules.
5. Implement only the requested task.
6. Ask before destructive changes or unapproved dependencies.
7. Test affected functionality.
8. Report actual verification results.
9. Update this document after significant verified work.

### Memory Update Rules

- Keep completed and pending tasks accurate.
- Record important decisions and their reasons.
- Record real bugs and their resolutions.
- Do not remove useful historical decisions.
- Do not record secrets or credentials.
- Do not mark untested functionality as verified.
- Keep the current status concise and up to date.

## 14. Changelog

| Date | Change |
|---|---|
| 2026-12-15 | Received Frigga Cloud Software Developer Intern practical assessment. |
| 2026-12-15 | Selected DevTrack as the assessment project. |
| 2026-12-17 | Created public GitHub repository and cloned it locally. |
| 2026-12-17 | Created, committed, and pushed PRD.md. |
| 2026-12-17 | Started preparing the remaining project context documents. |
| 2026-12-26 | Created root `AGENTS.md` to enforce DevTrack documentation, phase, approval, and verification rules. |
| 2026-12-26 | Verified frontend production build (`corepack pnpm@10.6.5 --dir client run build`, exit code `0`, Vite `8.4.4`, 23 modules, `438ms`, non-blocking `.npmrc` `EPERM` warning). |
| 2026-12-26 | Updated `memory.md` to record partial Phase 1 frontend foundation progress, build verification, and remaining incomplete work while keeping Phase 0 as the current phase (Phase 1 incomplete; tests and backend/MongoDB not verified). |
| 2026-12-27 | Synchronized `memory.md` and `phases.md` with verified Phase 1 frontend foundation progress (Tailwind CSS v4 via Vite plugin, `@layer base` reset rules, React Router DOM routes & manual route check, Axios service, `client/.env.example`, `server/.env.example`, `components/dashboard/`, `client/pnpm-lock.yaml`, reported passing build/lint/dev server), local MongoDB backend startup, `/api/health`, temporary Mongoose model validation & cleanup, and `cors({ credentials: true })`. Recorded pending limitations (post-layering styling inspection, runtime credentialed CORS test, unresolved MongoDB Atlas connectivity, and open Phase 0/Phase 1 items). |

---

## Final Principle

`memory.md` must always represent the actual state of DevTrack.

It is not a wish list or a record of what AI intends to build.

It is the source of truth for what has been completed, what is in progress, what remains pending, and why important technical decisions were made.