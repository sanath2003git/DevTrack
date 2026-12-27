# DevTrack

**A MERN-based Developer Task and Project Management System.**

DevTrack helps individual developers and small software teams organize projects, manage tasks, monitor priorities and deadlines, and track workspace progress from one centralized dark-first web application.

## Project Status

**Phases 1–5 MUST features are implemented, locally verified, and pushed to `main` (commit `5c2e26e`).**

- **Implemented:** Authentication & protected routes, Project Management (CRUD with archive & restore), Task Management (CRUD, statuses, priorities, due dates, overdue detection, search/filter/sort), and Live Dashboard statistics.
- **Remaining:** Phase 6/7 wrap-up and final submission checks.
- **Deferred (not yet implemented):** Project member management UI/API, task assignment (`assignedTo`), activity tracking & `/activity` timeline, visual Kanban board, and optional deployment.

## Features

### Implemented (Phases 1–5 MUST)

#### Authentication & Account Management
- User registration, login, and logout (`POST /api/auth/register`, `/login`, `/logout`).
- Password hashing with `bcryptjs` (`select: false` on `password` and `authVersion`, stripped via `toJSON`).
- JWT authentication stored in `HttpOnly` cookies (HS256 pinned, `authVersion` session revocation on logout).
- Double-submit CSRF protection (`csrf-csrf`) with per-session anonymous/authenticated identities and automatic rotation on login/register/logout.
- Rate limiting on login and registration (`express-rate-limit`).
- Protected frontend routes (`ProtectedRoute`, `PublicOnlyRoute`) and read-only user profile (`/settings`).

#### Project Management
- Create, list, view details, edit, archive, and restore projects (`/projects`, `/projects/:id`).
- Project statuses: `Active` (default), `On Hold`, `Completed`, `Archived`.
- Archive and restore only (`DELETE /api/projects/:id` archives; no permanent project deletion).
- Owner-only mutations; members have read-only access enforced by the backend.
- Search by project name, filter by status (default `All statuses`, including archived), and live task counts/completion progress aggregated from MongoDB.

#### Task Management
- Create, list, view details, edit, update status (`PATCH /api/tasks/:id/status`), and delete tasks (`/tasks` and inside `/projects/:id`).
- Task statuses: `Todo` (default), `In Progress`, `In Review`, `Completed`.
- Task priorities: `Low`, `Medium` (default), `High`, `Urgent`.
- Optional UTC-safe due dates with automatic `isOverdue` calculation (past UTC calendar day and not `Completed`).
- Search by title (regex-escaped), filter by project, status, priority, and overdue state, and sort by `createdAt`, `dueDate`, or `updatedAt` (ascending/descending).
- Archived projects keep tasks read-only (mutations rejected with HTTP `409`).
- Delete permitted for the project owner or task creator only.

#### Dashboard & Navigation
- Live workspace overview at `/` powered by `GET /api/dashboard/stats`.
- Personalized welcome panel with quick links to `/projects` and `/tasks`.
- Six live statistic cards: Total projects (noting archived count when present), Total tasks, Completed, Pending (`Todo` + `In Review`), In progress, and Overdue.
- Overall task completion progress bar.
- Recent projects (up to 5, with progress bars and links to `/projects/:id`) and recent tasks (up to 5, with status/priority/overdue badges).
- Responsive dark-first layout with loading, empty, success, and error states.

### Deferred / Future Scope

- Adding/removing registered users as project members (`GET/POST/DELETE /api/projects/:id/members`).
- Task assignment to project members (`assignedTo` field is retained in the Mongoose schema).
- Activity logging service and `/activity` timeline view (`Activity` model exists; `/activity` currently renders a placeholder).
- Visual Kanban board (drag-and-drop or column board view).
- Real-time collaboration, notifications, file attachments, and external integrations.
- Production deployment (Vercel, Render, MongoDB Atlas).

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, JavaScript (ES Modules) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) with custom dark-first CSS tokens |
| Routing | React Router DOM v7 |
| HTTP Client | Axios (with `withCredentials: true` and CSRF retry interceptor) |
| Backend | Node.js, Express 5, JavaScript (ES Modules) |
| Database | MongoDB with Mongoose 9 |
| Authentication & Security | `jsonwebtoken` (HS256, `HttpOnly` cookies), `bcryptjs`, `csrf-csrf`, `cookie-parser`, `cors`, `express-rate-limit`, `express-validator` |
| Logging | `morgan` *(currently listed in `devDependencies` — see Known Limitations)* |
| Package Manager | `pnpm` (`corepack pnpm@10.6.5`) |
| Testing & Quality | Vitest, Supertest, ESLint |
| Version Control | Git and GitHub |

> Note: `architecture.md` references `bcrypt`; the installed backend package is `bcryptjs` (`^3.0.3`).

## API Overview

All responses follow `{ success: true, message, data }` or `{ success: false, message }` (with `errors: [{ field, message }]` on validation failures).

| Group | Endpoints |
|---|---|
| Health | `GET /api/health` |
| Auth | `GET /api/auth/csrf`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Projects | `GET /api/projects`, `POST /api/projects`, `GET /api/projects/:id`, `PUT /api/projects/:id`, `DELETE /api/projects/:id` *(archives only)* |
| Tasks | `GET /api/tasks`, `POST /api/tasks`, `GET /api/tasks/:id`, `PUT /api/tasks/:id`, `PATCH /api/tasks/:id/status`, `DELETE /api/tasks/:id` |
| Dashboard | `GET /api/dashboard/stats` |

## Project Structure

```text
DevTrack/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Badge, ConfirmDialog, Icon, Modal, ProtectedRoute, PublicOnlyRoute, StatusMessage
│   │   │   ├── dashboard/
│   │   │   ├── layout/         # AppLayout, Sidebar, TopNavigation
│   │   │   ├── projects/       # ProjectCard, ProjectFormModal
│   │   │   └── tasks/          # TaskCard, TaskFilters, TaskFormModal
│   │   ├── context/            # AuthContext
│   │   ├── hooks/              # useAuth
│   │   ├── pages/              # Dashboard, Projects, ProjectDetails, Tasks, Login, Register, Profile, Placeholder
│   │   ├── services/           # api, authService, dashboardService, projectService, taskService
│   │   ├── utils/              # constants, formatDate
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── pnpm-lock.yaml
│   └── vite.config.js
├── server/                     # Express 5 + Mongoose 9 backend
│   ├── src/
│   │   ├── config/             # db.js
│   │   ├── controllers/        # auth, dashboard, project, task controllers
│   │   ├── middleware/         # authMiddleware, authRateLimit, csrfProtection
│   │   ├── models/             # Activity, Project, Task, User
│   │   ├── routes/             # auth, dashboard, project, task routes
│   │   ├── services/           # auth, dashboard, project, task services
│   │   ├── utils/              # authCookie, permissions
│   │   ├── validators/         # auth, project, task validators
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                  # auth.test.js, dashboard.test.js, project.test.js, task.test.js
│   ├── .env.example
│   ├── package.json
│   └── pnpm-lock.yaml
├── docs/
│   └── CODE0_USAGE.md
├── PRD.md
├── architecture.md
├── rules.md
├── phases.md
├── design.md
├── memory.md
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- **Node.js `>= 20.19.0`** (required by Mongoose 9)
- **pnpm** (via Corepack: `corepack pnpm@10.6.5`)
- **MongoDB** (local MongoDB instance verified; MongoDB Atlas URI supported if reachable from your network)
- **Git**

### 1. Clone the repository

```bash
git clone https://github.com/sanath2003git/DevTrack.git
cd DevTrack
```

### 2. Install dependencies

```bash
corepack pnpm@10.6.5 --dir server install
corepack pnpm@10.6.5 --dir client install
```

### 3. Configure environment variables

Create local `.env` files from the provided templates (never commit `.env` files):

**Backend (`server/.env`, copied from `server/.env.example`):**
- `PORT` (default `5000`)
- `NODE_ENV` (`development` or `production`)
- `MONGODB_URI` (development MongoDB connection URI)
- `MONGODB_TEST_URI` (dedicated isolated test database URI whose name contains `test` as a separate segment, e.g., `devtrack_test`; must differ from `MONGODB_URI`)
- `JWT_SECRET` (long random secret)
- `JWT_EXPIRES_IN` (duration with explicit unit `s`, `m`, `h`, `d`, or `w`, e.g., `1h`; unitless numbers are rejected)
- `CSRF_SECRET` (separate long random secret, must differ from `JWT_SECRET`)
- `CLIENT_URL` (default `http://localhost:5173`)

**Frontend (`client/.env`, copied from `client/.env.example`):**
- `VITE_API_URL` (default `http://localhost:5000/api`)

### 4. Run the application locally

Start the backend (from the repository root):

```bash
corepack pnpm@10.6.5 --dir server run start
```

*(For auto-reload during development, use `corepack pnpm@10.6.5 --dir server run dev`.)*

In a second terminal, start the frontend:

```bash
corepack pnpm@10.6.5 --dir client run dev
```

Open `http://localhost:5173` in your browser. The backend health endpoint is available at `http://localhost:5000/api/health`.

### 5. Run automated tests, lint, and build

```bash
# Backend integration tests (requires MONGODB_TEST_URI, JWT_SECRET, and CSRF_SECRET)
corepack pnpm@10.6.5 --dir server run test

# Frontend ESLint
corepack pnpm@10.6.5 --dir client run lint

# Frontend production build
corepack pnpm@10.6.5 --dir client run build
```

## Development Roadmap

- [x] Phase 0 — Repository setup and project documentation *(Code0 VS Code check remains unchecked)*.
- [x] Phase 1 — Frontend, backend, and local database foundation *(MongoDB Atlas connectivity remains unresolved)*.
- [x] Phase 2 — Authentication and authorization.
- [x] Phase 3 — Project management *(archive and restore; no permanent project deletion)*.
- [x] Phase 4 — Task management *(task assignment deferred to Phase 5 SHOULD)*.
- [x] Phase 5 — Dashboard and application integration *(MUST complete; collaboration & activity tracking deferred)*.
- [ ] Phase 6 — Final testing, security review, and bug fixing.
- [ ] Phase 7 — Final documentation and assessment preparation.
- [ ] Phase 8 — Deployment (optional).

## Screenshots and Demo

Desktop screenshots captured from the local running application (`1440 × 900` viewport):

### Dashboard
![DevTrack Dashboard](screenshots/dashboard.png)

### Projects List
![DevTrack Projects List](screenshots/projects.png)

### Project Details
![DevTrack Project Details](screenshots/project-details.png)

### Tasks
![DevTrack Tasks](screenshots/tasks.png)

### Profile / Settings
![DevTrack Profile and Settings](screenshots/profile.png)

### Login
![DevTrack Login](screenshots/login.png)

### Register
![DevTrack Register](screenshots/register.png)

## AI-Assisted Development

This project uses **Code0**, the AI coding extension developed by Frigga Cloud, as part of the development workflow.

AI assistance will be used for selected development activities while maintaining independent review and verification of generated code.

The developer will review the implementation, understand the code, and test functionality before accepting changes.

### Code0 Development Activities

A record of actual Code0-assisted development activities will be maintained in:

`docs/CODE0_USAGE.md`

This document will include:

- Development activity.
- Code0 suggestions or generated changes.
- Independent verification.
- Final outcome.

Only activities genuinely performed with Code0 will be documented.

## Testing

Verified results on the current local setup:

- **Backend integration tests (`Vitest` + `Supertest`, isolated test DB):** **4 test files passed, 27/27 tests passed**
  - `server/tests/auth.test.js`: 9 passed
  - `server/tests/project.test.js`: 7 passed
  - `server/tests/task.test.js`: 7 passed
  - `server/tests/dashboard.test.js`: 4 passed
- **Frontend ESLint:** Passed (no errors or warnings).
- **Frontend production build (`Vite`):** Passed.
- **Manual browser verification:**
  - Auth: register, session persistence on refresh, logout, redirect after logout, login, `/settings` profile display, invalid password error.
  - Projects: create, view, edit, archive/restore, filters, search, and details checks.
  - Tasks: create, edit, status changes, filtering, searching, sorting, and deletion.
  - Dashboard: live stats matching real workspace data (`1` Active project, `0` tasks), quick links, project details link, Refresh control, reload persistence, Sidebar Tasks badge removed, and `0` console errors.

## Known Limitations

- **MongoDB Atlas connectivity:** Local MongoDB is verified for development and tests; connecting to MongoDB Atlas currently fails on this environment with `ECONNREFUSED` (Node.js DNS points to `127.0.0.1` while Windows DNS/TCP checks succeed).
- **Backend package metadata:** `server/package.json` still lists `morgan` under `devDependencies` (even though imported unconditionally in `server/src/app.js`) and `"main": "index.js"` instead of `"src/server.js"`.
- **Dual lockfiles:** `client/pnpm-lock.yaml` and `server/pnpm-lock.yaml` are the active pnpm lockfiles; a stale tracked `client/package-lock.json` remains in the repository.
- **Deferred features:** Project member management, task assignment, activity tracking (`/activity` placeholder), and visual Kanban board are not implemented.
- **No frontend unit-test runner:** Verification relies on ESLint, Vite build, and manual browser testing.
- **Minor Dashboard UX note:** If `GET /api/dashboard/stats` fails on initial load, the error banner with `Retry` renders above fallback `0` stat cards.
- **Password library naming:** `architecture.md` specifies `bcrypt`, while the backend uses `bcryptjs` (`^3.0.3`).
- **Populated recent-task Dashboard check:** In the Phase 5 browser verification run, the test account had 0 tasks, so populated recent-task cards/overdue badges on the Dashboard itself were verified via backend automated tests (`dashboard.test.js`) and Phase 4 task browser checks.

## Project Documentation

| Document | Description |
|---|---|
| `PRD.md` | Product requirements and feature specifications |
| `architecture.md` | Technical architecture and system design |
| `rules.md` | Coding standards and AI development guidelines |
| `phases.md` | Development roadmap and milestones |
| `design.md` | UI design system and visual guidelines |
| `memory.md` | Project progress, decisions, and development history |

## Author

Developed as part of the Software Developer Intern practical assessment at Frigga Cloud Private Limited.

---

**DevTrack — Plan projects. Manage tasks. Track progress.**
