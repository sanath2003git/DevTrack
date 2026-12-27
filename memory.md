# Project Memory

> This is the living project memory for DevTrack.
>
> Update this document after every significant development task, verified milestone, architectural decision, or important bug fix.
>
> Never mark work as completed unless it has actually been implemented and verified.

## 1. Project Information

- **Project Name:** DevTrack
- **Project Type:** Developer Task and Project Management System
- **Project Status:** Phases 1–5 MUST implemented, locally verified, and pushed to `main` (`5c2e26e`); Phase 6/7 wrap-up remaining
- **Technology Stack:** MERN (MongoDB, Express.js, React.js, Node.js)
- **Repository:** https://github.com/sanath2003git/DevTrack
- **Repository Visibility:** Public
- **Development Environment:** Visual Studio Code
- **Version Control:** Git and GitHub Desktop
- **Mandatory AI Extension:** Code0 by Frigga Cloud
- **Assessment Deadline:** 28 December 2026

## 2. Current Status

- **Current Phase:** Phases 6–7 wrap-up (Testing/Security review & Documentation/Submission prep); Phases 1–5 MUST features are complete and verified locally (Phase 0 Code0 VS Code check and Phase 1 MongoDB Atlas connectivity remain open/unresolved)
- **Current Development Stage:** Application commit `5c2e26e` (`5c2e26eaef5756853a903f581a02ce796b50eca5`, 73 files) pushed to GitHub `main`; `README.md`, `memory.md`, and `phases.md` synchronized (`2026-12-27`)
- **Last Updated:** 2026-12-27
- **Overall Health:** Strong — 4 backend test suites (27/27 tests) pass against isolated local test DB (`devtrack_test`), frontend ESLint and Vite build pass, and browser verification passed across Phases 2–5 MUST flows; MongoDB Atlas connectivity and optional Phase 5 `SHOULD` features remain open/deferred

All six root project context documents and `docs/CODE0_USAGE.md` exist in the repository, along with `.gitignore` rules protecting `.env` files and `node_modules/`. The complete Phases 1–5 MUST application (authentication, projects with archive/restore, tasks with CRUD/status/priority/due dates/overdue/search/filter/sort, and live dashboard overview) is implemented, verified against local MongoDB, and pushed in commit `5c2e26e`.

## 3. Completed Work

### Repository Setup & Documentation

- [x] Created public GitHub repository named `DevTrack`.
- [x] Cloned the repository using GitHub Desktop.
- [x] Created and maintained `PRD.md`, `architecture.md`, `rules.md`, `phases.md`, `design.md`, and `memory.md`.
- [x] Configured `.gitignore` (root, `client/`, `server/`) excluding `node_modules/`, `.env`, and `.env.*` while preserving `!.env.example`.
- [x] Created `docs/CODE0_USAGE.md` (`2026-12-26` snapshot; kept untouched until after submission).
- [x] Committed and pushed Phases 1–5 application implementation on `main` (`5c2e26e`, 73 files).
- [ ] Verify Code0 extension installation in VS Code *(remains unchecked pending explicit verification)*.

### Phase 1 — Foundation & Local Database

- [x] React 19 + Vite 8 frontend shell, Tailwind CSS v4 (`@tailwindcss/vite`), `@layer base` reset rules, dark-first `dt-*` CSS tokens.
- [x] React Router DOM v7 routes (`/login`, `/register`, `/`, `/projects`, `/projects/:id`, `/tasks`, `/activity`, `/settings`, `*` → `/`).
- [x] Axios API service (`client/src/services/api.js`) with `VITE_API_URL` fallback (`http://localhost:5000/api`) and `withCredentials: true`.
- [x] Environment templates created (`client/.env.example`, `server/.env.example`).
- [x] Full documented frontend and backend folder structures created (including `client/src/components/dashboard/` and `server/tests/`).
- [x] Express 5 + ES Modules backend running against **local MongoDB** with `GET /api/health` returning `200 OK`.
- [x] Credentialed CORS HTTP headers and preflight verified (`2026-12-27`: `GET /api/health` `200 OK`, `OPTIONS` `204 No Content`, `Access-Control-Allow-Origin: http://localhost:5173`, `Access-Control-Allow-Credentials: true`).
- [x] All four Mongoose schemas defined and aligned (`User`, `Project`, `Task`, `Activity`), with temporary validation checks passing.
- [x] `User` schema protects `password` and `authVersion` with `select: false` and strips both in `toJSON`.
- [x] `server/src/server.js` handles Express 5 `app.listen()` bind errors safely (logs sanitized `{ name, code }`, sets `process.exitCode = 1`, disconnects Mongoose cleanly instead of printing a misleading success message).
- [ ] **Unresolved:** MongoDB Atlas connectivity fails with `{ name: 'Error', code: 'ECONNREFUSED' }` on this host (local MongoDB is verified for development and automated tests).

### Phase 2 — Authentication & Authorization

- [x] Backend auth API (`/api/auth/csrf`, `/register`, `/login`, `/logout`, `/me`) using `bcryptjs` (`^3.0.3`), HS256-pinned JWT in `HttpOnly` cookies, strict `JWT_EXPIRES_IN` unit parsing (`s|m|h|d|w`), `authVersion` revocation on logout, and strict 24-hex ObjectId subject validation.
- [x] Double-submit CSRF protection (`csrf-csrf`) with domain-separated per-session identities (`auth:` / `anon:`), random anonymous session cookies (`devtrack_csrf_sid` / `__Host-devtrack_csrf_sid`), and rotation on register/login/logout.
- [x] Rate limiting (`express-rate-limit`) on login and registration (`10` attempts / `15m` per IP).
- [x] Fail-closed isolated test DB guard in test suites (`MONGODB_URI` + distinct `MONGODB_TEST_URI` containing `test` segment + distinct `JWT_SECRET`/`CSRF_SECRET`).
- [x] Frontend `AuthContext`, `useAuth`, `authService`, `ProtectedRoute`, `PublicOnlyRoute`, `LoginPage`, `RegisterPage` (72 UTF-8 byte password check; `confirmPassword` never sent), `ProfilePage` (`/settings`), `Sidebar` user profile/logout, and `TopNavigation` initials.
- [x] Axios interceptor attaches `X-CSRF-Token` on mutations, retries once only on exact `403` `'Invalid CSRF token.'`, and excludes all `/auth/*` endpoints from global `401` redirects.
- [x] Verified: `server/tests/auth.test.js` (9/9 passed); user-reported manual browser verification (register, refresh persistence, logout, redirect after logout, valid login, `/settings`, invalid password error `Invalid email or password.`).

### Phase 3 — Project Management

- [x] `Project` schema updated with `PROJECT_STATUSES = ['Active', 'On Hold', 'Completed', 'Archived']` (default `'Active'`), `members` default `[]`, `name` (2–100 chars), `description` (≤1,000 chars), and `owner` / `members` indexes.
- [x] Reusable `server/src/utils/permissions.js` (`isProjectOwner`, `isProjectMember`, `canAccessProject`).
- [x] Backend Project API (`GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/:id`) with strict `matchedData(req)` validation, owner-only mutations, read-only member access, regex-escaped search, status filtering, mass-assignment protection, and single-query `Task.aggregate()` `taskStats` (`total`, `completed`, `progress`).
- [x] **Archive & restore only:** `DELETE /api/projects/:id` archives (preserves project and linked tasks); restore uses `PUT /api/projects/:id` `{ status: 'Active' }`. No permanent project deletion.
- [x] Shared frontend utilities/primitives created (`constants.js`, `formatDate.js` with UTC-safe deadlines, `Badge`, `StatusMessage`, `Modal`, `ConfirmDialog`).
- [x] `projectService.js`, `ProjectCard`, `ProjectFormModal` (edit status options restricted to `Active`/`On Hold`/`Completed`; hidden when editing archived project), `ProjectsPage` (default filter `All statuses`, debounced search), and `ProjectDetailsPage` (`/projects/:id`).
- [x] Verified: `server/tests/project.test.js` (7/7 passed); frontend ESLint & build passed; user-reported Phase 3 browser checks passed.

### Phase 4 — Task Management

- [x] `Task` schema updated with `TASK_STATUSES` (`Todo`, `In Progress`, `In Review`, `Completed`, default `'Todo'`), `TASK_PRIORITIES` (`Low`, `Medium`, `High`, `Urgent`, default `'Medium'`), `title` (2–150 chars), `description` (≤2,000 chars), compound indexes (`project + status`, `project + priority`, `project + dueDate`). Existing `assignedTo` field retained unused for deferred assignment.
- [x] Backend Task API (`GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/:id`, `PATCH /api/tasks/:id/status`) with parent-project access checks, owner-or-creator delete rule, archived-project read-only guard (`409` on mutations, checked after `404`/`403`), UTC calendar-day `isOverdue`, whitelisted sorting (`createdAt`, `dueDate`, `updatedAt`), regex-escaped search, and optional field clearing (`description: ''`, `dueDate: null`).
- [x] Frontend `taskService.js`, `TaskCard` (quick status selector, badges, overdue indicator never on `Completed`), `TaskFilters`, `TaskFormModal` (no assignment UI), `TasksPage` (`/tasks`, grouped by project), `ConfirmDialog` `danger` variant, and live integration in `ProjectDetailsPage` (re-fetching `taskStats` without duplicate task fetches).
- [x] Verified: `server/tests/task.test.js` (7/7 passed); frontend ESLint & build passed; user-confirmed populated-task browser verification (create, edit, status changes, filtering, searching, sorting, and deletion).

### Phase 5 — Dashboard & Application Integration (MUST)

- [x] Backend `GET /api/dashboard/stats` (`dashboardService`, `dashboardController`, `dashboardRoutes`) using a single `$facet` aggregation scoped to accessible projects, returning `totalProjects`, `archivedProjects`, `totalTasks`, `completedTasks`, `pendingTasks` (`Todo` + `In Review`), `inProgressTasks`, `overdueTasks`, `overallProgress`, top 5 `recentProjects` (with `taskStats`), and top 5 `recentTasks` (with `isOverdue`). Includes archived projects/tasks in overall totals; exposes no sensitive user fields.
- [x] Frontend `dashboardService.js` and live `DashboardPage.jsx` (welcome panel, quick links, 6 stat cards, overall progress bar, recent projects/tasks, Refresh button, loading/empty/error states).
- [x] Removed the hardcoded `0` Tasks badge from `client/src/components/layout/Sidebar.jsx`.
- [x] Verified: `server/tests/dashboard.test.js` (4/4 passed; total backend suite **4 files, 27/27 passed**), frontend ESLint & Vite build passed, and live browser verification after backend restart passed (stats matched `1` Active project / `0` tasks, quick links & project details navigation worked, Refresh & reload persistence worked, Sidebar badge gone, `0` console errors).

### Build Verification History (`2026-12-26` — Historical Baseline)

- `corepack pnpm@10.6.5 --dir client run build`: exit `0`, Vite `8.4.4`, `23` modules, `438ms`, non-blocking `.npmrc` `EPERM` warning reading `[local npm configuration path]`.

## 4. Documentation Status

| Document | Purpose | Status |
|---|---|---|
| `PRD.md` | Product requirements | Committed and pushed |
| `architecture.md` | Technical architecture | Committed and pushed (notes `bcrypt` vs. installed `bcryptjs`) |
| `rules.md` | AI coding rules | Committed and pushed |
| `phases.md` | Development roadmap | Synchronized with Phases 1–5 (`2026-12-27`, local edits pending commit) |
| `design.md` | Design system | Committed and pushed |
| `memory.md` | Project memory | Synchronized with Phases 1–5 (`2026-12-27`, local edits pending commit) |
| `README.md` | Repository overview & setup | Updated with Phases 1–5 status, setup, API, tests, and limitations (`2026-12-27`, local edits pending commit) |
| `docs/CODE0_USAGE.md` | Code0 usage evidence | Committed and pushed (`2026-12-26` snapshot; untouched as instructed) |

## 5. Current Product Scope

- **Implemented:** Auth & profile, Projects (CRUD + archive/restore + stats), Tasks (CRUD + status/priority/due dates/overdue/search/filter/sort), Live Dashboard & navigation.
- **Deferred:** Project member management, task assignment, activity logging & `/activity` timeline, visual Kanban board, and optional deployment.

## 6. Technology Decisions

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4, React Router DOM v7, Axios |
| Backend | Node.js, Express 5, Mongoose 9, `bcryptjs`, `jsonwebtoken`, `csrf-csrf`, `express-validator`, `express-rate-limit` |
| Database | MongoDB (local verified; Atlas unresolved) |
| Language | JavaScript ES Modules (`.js` / `.jsx`) |
| Package Manager | `pnpm` (`corepack pnpm@10.6.5`) |
| Testing | Vitest, Supertest, ESLint |

## 7. Important Architecture Decisions

- **ADR-001–006, 008–010:** Followed per `architecture.md` (MERN, Vite, ES Modules, REST APIs, Mongoose, JWT in `HttpOnly` cookies, layered backend, React Context).
- **Password hashing:** Backend uses `bcryptjs` (`^3.0.3`), diverging from `bcrypt` named in `architecture.md` (approved to remain unchanged).
- **Project archive/restore:** `DELETE /api/projects/:id` archives rather than permanently deleting, keeping linked tasks intact.
- **Express 5 compatibility:** All query/body/param access uses `matchedData(req, { locations: [...] })`; `app.listen()` explicitly handles the `error` argument.

## 8. Current Development Progress

| Phase | Description | Status |
|---|---|---|
| Phase 0 | Repository and project setup | Substantially complete *(Code0 VS Code check remains unchecked)* |
| Phase 1 | Application foundation and database | Complete locally *(MongoDB Atlas connectivity remains unresolved)* |
| Phase 2 | Authentication and authorization | Complete and verified (`auth.test.js` 9/9 + browser checks) |
| Phase 3 | Project management | Complete and verified (`project.test.js` 7/7 + browser checks; archive/restore only) |
| Phase 4 | Task management | Complete and verified (`task.test.js` 7/7 + lint/build + browser checks) |
| Phase 5 | Dashboard and integration | MUST complete and verified (`dashboard.test.js` 4/4 + browser checks); `SHOULD` deferred |
| Phase 6 | Testing, security, and bug fixing | In progress (automated backend tests passing; final wrap-up remaining) |
| Phase 7 | Documentation and assessment prep | In progress (`README.md`, `memory.md`, `phases.md` updated locally) |
| Phase 8 | Deployment | Optional / not started |

## 9. Current Next Steps

1. Review and commit updated `README.md`, `memory.md`, and `phases.md` (and push manually).
2. Perform final submission hygiene checks (keep `.code0/`, `AGENTS.md`, `client/README.md`, unused Vite starter assets, and `server/package-lock.json` excluded unless explicitly decided otherwise).
3. Decide whether to fix `server/package.json` (`morgan` in `devDependencies`, `"main": "index.js"`) and stale tracked `client/package-lock.json` before final submission.
4. Optionally capture final screenshots for `README.md` and run a populated-task Dashboard visual check if tasks are added to the demo workspace.
5. Verify Code0 extension availability in VS Code when ready to close Phase 0.

## 10. Known Issues and Risks

- **MongoDB Atlas connectivity unresolved:** Fails with `{ name: 'Error', code: 'ECONNREFUSED' }` (Node.js `dns.getServers()` reports `127.0.0.1` while Windows SRV and TCP `27017` checks succeed). Local MongoDB is verified for development and tests.
- **Backend package metadata:** `morgan` (`^1.12.1`) remains in `devDependencies` though unconditionally imported in `server/src/app.js`; `server/package.json` `"main"` is `"index.js"` instead of `"src/server.js"`.
- **Password hashing dependency mismatch:** `architecture.md` specifies `bcrypt`, while `server/package.json` uses `bcryptjs` (`^3.0.3`).
- **Dual lockfiles:** Active pnpm lockfiles exist (`client/pnpm-lock.yaml`, `server/pnpm-lock.yaml`, both committed in `5c2e26e`). Stale `client/package-lock.json` remains tracked, and untracked `server/package-lock.json` remains on disk.
- **Deferred `SHOULD` features:** Project member management, task assignment (`assignedTo`), activity tracking (`/activity` placeholder), and visual Kanban board are intentionally deferred.
- **Populated recent-task Dashboard visual check:** Test account had `0` tasks during Phase 5 browser verification, so populated recent-task cards/overdue badges on the Dashboard itself were verified via `dashboard.test.js` and Phase 4 `/tasks` browser checks rather than on `/` directly.
- **Minor Dashboard error-fallback UX:** If `GET /api/dashboard/stats` fails on initial load, the error banner with `Retry` renders above default `0` fallback stat cards.
- **No frontend unit-test suite:** Frontend verification relies on ESLint, Vite build, and manual browser checks.
- **Non-blocking `.npmrc` warning:** `pnpm` previously logged `EPERM` reading `[local npm configuration path]`; non-blocking.
- **Documentation drift (minor):** `architecture.md` Section 15 lists root `.env.example` and root `package.json` (actual templates are `client/.env.example` and `server/.env.example`; no root `package.json`). `design.md` Section 16 examples use `bg-primary` rather than `--color-dt-primary`.
- **Low-severity deferred auth hardening notes (from Milestone 1 review):** Untrimmed secret comparison, `registerUser` DB write before `JWT_EXPIRES_IN` validation, module-load `isProductionAtInit` vs. per-call `NODE_ENV` check; minor low-priority frontend polish items (in-flight forced CSRF refresh edge case, duplicated `getSafeRedirectPath`/`getInitials` helpers, `role="img"` on top-nav avatar).

## 11. Failed Approaches & Technical Lessons

- **Express 5 `app.listen()` silent bind error swallowing:**
  - **Problem:** `app.listen(port, () => console.log(...))` ignored the `error` argument passed by Express 5's `server.once('error', done)`, printing a misleading `"listening on port 5000"` message while MongoDB sockets kept the process alive with zero listening sockets.
  - **Resolution:** Updated `server/src/server.js` to inspect `error`, log sanitized `{ name, code }` diagnostics, set `process.exitCode = 1`, and disconnect Mongoose cleanly.
- **`express-validator` `.optional({ values: 'null' })` + `matchedData()` stripping `null`:**
  - **Problem:** `matchedData(req)` omits fields marked `.optional({ values: 'null' })` when the client sends `null`, which would silently break clearing `deadline`/`dueDate` and `description`.
  - **Resolution:** Used `.optional()` with explicit custom validators accepting `null` in `projectValidators.js` and `taskValidators.js`.
- **Rate limiter `429` inside `project.test.js`:**
  - **Problem:** Calling `registerSession()` in every test exceeded `registerRateLimit` (`10` per `15m` per IP), causing tests 6–7 to fail with `429`.
  - **Resolution:** Reused 3 shared authenticated sessions (`owner`, `member`, `outsider`) registered once in `beforeAll` across `project.test.js`, `task.test.js`, and `dashboard.test.js` without weakening production rate limits.
- **Stale running backend process causing `404 Route not found` on `/api/dashboard/stats`:**
  - **Problem:** Because the backend was running under `node src/server.js` (not `nodemon`), it did not pick up the newly mounted `/api/dashboard` route until restarted.
  - **Resolution:** Stopped the old backend process and restarted `corepack pnpm@10.6.5 --dir server run start`; Dashboard verification then passed.

## 12. Code0 Usage Tracking

Genuine Code0 activities are documented in `docs/CODE0_USAGE.md` (`2026-12-26` snapshot; not modified during Phases 2–5). Never fabricate Code0 history or attribute work from other tools to Code0.

## 13. Important AI Instructions

Every AI coding session must read all six context documents, inspect existing code, respect approval boundaries, run only explicitly authorized verification commands, never inspect `.env` secrets, and report actual results honestly.

## 14. Changelog

| Date | Change |
|---|---|
| 2026-12-15 | Received Frigga Cloud Software Developer Intern practical assessment and selected DevTrack. |
| 2026-12-17 | Created public GitHub repository, cloned locally, pushed `PRD.md`, started context docs. |
| 2026-12-26 | Created root `AGENTS.md` and `docs/CODE0_USAGE.md` snapshot; verified historical frontend production build (`Vite 8.4.4`, `438ms`). |
| 2026-12-27 | Completed Phase 1 frontend/backend foundation checks against local MongoDB, including credentialed CORS HTTP headers/preflight. |
| 2026-12-27 | Completed Phase 2 backend auth remediation (`authCookie`, `csrfProtection`, `authController`, `authValidators`, `authMiddleware`, `auth.test.js` 9/9 passed) and frontend auth (`AuthContext`, `useAuth`, `authService`, `api.js` CSRF/401 interceptors, `LoginPage`, `RegisterPage`, `ProfilePage`, `ProtectedRoute`, `PublicOnlyRoute`, `Sidebar`, `TopNavigation`). Fixed Express 5 `app.listen()` error handling in `server/src/server.js`. Manual auth browser checks passed. |
| 2026-12-27 | Completed Phase 3 Project Management backend (`Project.js`, `permissions.js`, `projectValidators`, `projectService`, `projectController`, `projectRoutes`, `project.test.js` 7/7 passed with shared `beforeAll` sessions; archive/restore only) and frontend (`constants`, `formatDate`, `Badge`, `StatusMessage`, `Modal`, `ConfirmDialog`, `projectService`, `ProjectCard`, `ProjectFormModal`, `ProjectsPage`, `ProjectDetailsPage`, `AppLayout`, `Icon`). Lint, build, and browser checks passed. |
| 2026-12-27 | Completed Phase 4 Task Management backend (`Task.js`, `taskValidators`, `taskService`, `taskController`, `taskRoutes`, `task.test.js` 7/7 passed; archived read-only `409`, owner/creator delete) and frontend (`taskService`, `TaskCard`, `TaskFilters`, `TaskFormModal`, `TasksPage`, `ConfirmDialog` danger variant, live integration in `ProjectDetailsPage`). Lint, build, and populated-task browser checks passed. |
| 2026-12-27 | Completed Phase 5 Dashboard & Integration MUST (`dashboardService`, `dashboardController`, `dashboardRoutes`, `dashboard.test.js` 4/4 passed — total **27/27** backend tests passing; `client/src/services/dashboardService.js`, live `DashboardPage.jsx`, removed hardcoded `0` Tasks badge in `Sidebar.jsx`). Restarted backend and passed live Dashboard browser verification. |
| 2026-12-27 | Committed and pushed Phases 1–5 application code, configs, `pnpm-lock.yaml` files, and all 4 backend test suites to `main` (`5c2e26eaef5756853a903f581a02ce796b50eca5`, 73 files). |
| 2026-12-27 | Updated `README.md`, `memory.md`, and `phases.md` to accurately reflect Phases 1–5 status, verified tests, `28 December 2026` deadline, `bcryptjs`, deferred features, and open limitations (`docs/CODE0_USAGE.md` untouched). |

---

## Final Principle

`memory.md` must always represent the actual state of DevTrack — verified facts, real limitations, and honest progress.
