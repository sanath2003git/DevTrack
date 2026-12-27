# Development Phases

> **Development Rule:** Complete and verify one phase before moving to the next. Do not skip phases or start unrelated features before completing the current phase.
>
> **Project:** DevTrack – Developer Task Management System
>
> **Technology:** MongoDB, Express.js, React.js, Node.js (MERN)
>
> **Assessment Deadline:** 28 December 2026

## Development Strategy

Development follows an incremental approach.

The primary objective is to deliver a functional, tested, and documented MERN application within the assessment deadline.

### Priority Levels

- **MUST:** Essential for the assessment and MVP.
- **SHOULD:** Important improvements, implemented after MUST requirements.
- **COULD:** Optional features, implemented only if time permits.

### Core Development Priorities

1. Project setup and configuration.
2. MongoDB database and backend foundation.
3. User authentication and authorization.
4. Project management.
5. Task management.
6. Dashboard and frontend integration.
7. Testing, security, and bug fixing.
8. Documentation and assessment preparation.

Advanced collaboration, integrations, and deployment must not delay the working MVP.

---

## Phase 0 — Repository and Project Setup

**Objective:** Prepare the repository, development environment, and project context.

### Tasks

- [x] Create the public GitHub repository.
- [x] Clone the repository using GitHub Desktop.
- [x] Create `PRD.md`.
- [x] Create `architecture.md`.
- [x] Create `rules.md`.
- [x] Create `phases.md`.
- [x] Create `design.md`.
- [x] Create `memory.md`.
- [x] Create `docs/CODE0_USAGE.md`.
- [x] Review and commit the context documents. *(Initial context docs pushed in 8da657f; latest README.md, memory.md, and phases.md updates pending commit.)*
- [ ] Verify Code0 extension installation. *(Remains unchecked pending explicit verification in VS Code.)*
- [x] Configure the initial `.gitignore`. *(Root `.gitignore`, `client/.gitignore`, and `server/.gitignore` exclude `node_modules/`, `.env`, and `.env.*` while preserving `!.env.example`.)*

### Dependencies

None.

### Expected Output

A documented and organized project repository ready for implementation.

### Definition of Done

- All six context documents exist in the repository root.
- Code0 is installed and available in VS Code.
- The repository is publicly accessible on GitHub.
- Context documents are committed and pushed.
- No credentials or environment secrets are committed.

### Testing and Verification

- Verify the GitHub repository.
- Verify all context documents are present.
- Verify `.gitignore` excludes environment files and dependencies.
- Verify Code0 can be accessed from VS Code.

---

## Phase 1 — Application Foundation and Database

**Objective:** Initialize the React frontend, Express backend, and MongoDB connection.

### Tasks

**Frontend — MUST**

- [x] Initialize React using Vite.
- [x] Configure the JavaScript environment.
- [x] Configure Tailwind CSS. *(Tailwind CSS v4 configured via `@tailwindcss/vite` plugin; global reset/base rules moved into `@layer base` and live pages verified in browser.)*
- [x] Install React Router DOM and Axios after approval. *(Routes configured for `/login`, `/register`, `/`, `/projects`, `/projects/:id`, `/tasks`, `/activity`, `/settings`, and `*` → `/`; Axios service configured with `VITE_API_URL` fallback, `withCredentials: true`, CSRF sync, and global `401` handling.)*
- [x] Create the initial frontend folder structure. *(Includes `client/src/components/dashboard/`.)*
- [x] Create the main application entry point.
- [x] Verify the frontend runs locally. *(ESLint, Vite production build, dev server, and browser navigation verified.)*

**Backend — MUST**

- [x] Initialize the Node.js project. *(Note: `server/package.json` still lists `"main": "index.js"` and `morgan` under `devDependencies`.)*
- [x] Configure Express.js. *(Express 5.3.0 startup verified against local MongoDB, including `app.listen()` error handling in `server/src/server.js`.)*
- [x] Configure ES Modules.
- [x] Create the backend folder structure. *(All documented subdirectories under `server/src/` and `server/tests/` exist and are pushed in `5c2e26e`.)*
- [x] Configure environment variables. *(`dotenv/config` loaded in `server/src/app.js`; `server/.env.example` and `client/.env.example` created with placeholder values.)*
- [x] Configure CORS and JSON middleware. *(`cors({ origin: clientUrl, credentials: true })` and `express.json()` configured in `server/src/app.js`; credentialed CORS HTTP headers/preflight and full browser cookie/auth exchange verified.)*
- [x] Create a basic health-check endpoint. *(`GET /api/health` returned `200` `{"success":true,"message":"Server is healthy","data":{"status":"ok"}}`.)*
- [ ] Connect the backend to MongoDB Atlas using Mongoose. *(**Local MongoDB** connection is verified; **MongoDB Atlas** connectivity remains unresolved with `{ name: 'Error', code: 'ECONNREFUSED' }`.)*

**Database — MUST**

- [x] Create the User schema. *(`password` and `authVersion` have `select: false` and are stripped in `toJSON`.)*
- [x] Create the Project schema.
- [x] Create the Task schema.
- [x] Create the Activity schema.
- [x] Define relationships and validation rules. *(Verified via Mongoose checks and automated backend test suites against isolated local `devtrack_test`.)*

### Dependencies

Phase 0 complete.

### Expected Output

A running React frontend, Express backend, and working MongoDB connection.

### Definition of Done

- React application runs successfully.
- Express server starts successfully.
- MongoDB connection succeeds.
- Health-check endpoint returns a successful response.
- Initial Mongoose models are defined.
- No secrets are exposed in the repository.

### Testing Requirements

- Run the frontend locally.
- Run the backend locally.
- Verify the health-check endpoint using Postman.
- Verify MongoDB connectivity.
- Verify database validation with sample records.

---

## Phase 2 — Authentication and Authorization

**Objective:** Implement secure user registration, login, logout, and protected routes.

### Tasks

**Backend — MUST**

- [x] Implement user registration.
- [x] Validate registration fields.
- [x] Hash passwords using `bcryptjs`. *(Installed library is `bcryptjs` `^3.0.3`; `architecture.md` references `bcrypt`.)*
- [x] Implement user login.
- [x] Verify passwords securely.
- [x] Generate JWT authentication tokens. *(HS256 pinned, explicit `JWT_EXPIRES_IN` duration units enforced.)*
- [x] Configure HttpOnly authentication cookies.
- [x] Implement authentication middleware. *(Validates JWT subject, `authVersion`, and `NotBeforeError`.)*
- [x] Implement logout. *(Increments `authVersion`, clears auth cookie, rotates anonymous CSRF session.)*
- [x] Implement the current-user endpoint.
- [x] Protect private API endpoints. *(Includes per-session CSRF protection and rate limiting.)*

**Frontend — MUST**

- [x] Create registration page. *(Client-side `confirmPassword`, 72 UTF-8 byte check; `confirmPassword` never sent.)*
- [x] Create login page.
- [x] Create authentication context.
- [x] Create protected route handling. *(`ProtectedRoute` and `PublicOnlyRoute`.)*
- [x] Connect authentication forms to backend APIs.
- [x] Display authentication errors.
- [x] Implement logout functionality. *(Includes `/api/auth/me` reconciliation on failure.)*

### Dependencies

Phase 1 complete *(local MongoDB verified; Atlas unresolved)*.

### Expected Output

A functional authentication system.

### Definition of Done

- Users can register.
- Users can log in with valid credentials.
- Invalid credentials are rejected.
- Passwords are stored as hashes.
- Protected routes reject unauthenticated requests.
- Authenticated users can access protected pages.
- Users can log out successfully.

*(Verified: `server/tests/auth.test.js` 9/9 passed, ESLint/build passed, and manual browser checks passed.)*

### Testing Requirements

- Test valid registration.
- Test duplicate email registration.
- Test valid login.
- Test invalid login.
- Test protected routes without authentication.
- Test authenticated access.
- Test logout and session invalidation behavior.

---

## Phase 3 — Project Management

**Objective:** Allow developers to create and manage projects.

### Tasks

**Backend — MUST**

- [x] Implement project creation API.
- [x] Implement project listing API. *(Supports `status` and regex-escaped `search` filters.)*
- [x] Implement project details API. *(Includes aggregated `taskStats`.)*
- [x] Implement project update API. *(Supports editing and restoring archived projects to `Active`.)*
- [x] Implement project deletion or archiving. *(**Archive and restore only** via `DELETE /api/projects/:id` and `PUT /api/projects/:id`; no permanent deletion.)*
- [x] Validate project information. *(Strict 24-hex IDs, `name` 2–100, `description` ≤1,000, status enum, calendar-checked deadlines, mass-assignment blocked.)*
- [x] Enforce project ownership permissions. *(Owners mutate/archive/restore; members read-only; outsiders `403`.)*

**Frontend — MUST**

- [x] Create projects listing page. *(Default filter `All statuses`, including archived.)*
- [x] Create project creation form. *(`ProjectFormModal`.)*
- [x] Create project details page. *(`/projects/:id`.)*
- [x] Implement project editing. *(Edit status options: `Active`, `On Hold`, `Completed` only; hidden for archived projects.)*
- [x] Implement project deletion or archiving. *(Archive via `ConfirmDialog` only; separate `Restore` button restores to `Active`.)*
- [x] Display project status and deadline. *(UTC-safe deadline formatting.)*
- [x] Display project task counts and progress where available.

### Dependencies

Phase 2 complete.

### Expected Output

A working project management module.

### Definition of Done

- Authenticated users can create projects.
- Users can view their projects.
- Project information can be updated.
- Users cannot modify projects they are not authorized to access.
- Project deletion or archiving works correctly. *(Archive and restore verified; permanent delete intentionally excluded.)*
- Project data persists in MongoDB.

*(Verified: `server/tests/project.test.js` 7/7 passed, ESLint/build passed, and manual browser checks passed.)*

### Testing Requirements

- Test project creation.
- Test project listing.
- Test project retrieval.
- Test project updates.
- Test deletion or archiving.
- Test unauthorized access.
- Test invalid project data.

---

## Phase 4 — Task Management

**Objective:** Implement the main task management functionality.

### Tasks

**Backend — MUST**

- [x] Implement task creation API.
- [x] Implement task listing API. *(Filters: `project`, `status`, `priority`, `overdue`, `search`; whitelisted sort: `createdAt`, `dueDate`, `updatedAt`.)*
- [x] Implement task details API.
- [x] Implement task update API. *(Supports clearing `description`/`dueDate`; blocks `project`/`createdBy`/`assignedTo` mass assignment.)*
- [x] Implement task deletion API. *(Owner or task creator only; parent project preserved.)*
- [x] Implement task status updates. *(`PATCH /api/tasks/:id/status`.)*
- [x] Implement task priority handling.
- [x] Implement due-date validation. *(Calendar-checked dates + UTC calendar-day `isOverdue`.)*
- [x] Enforce project and task access permissions. *(Archived projects read-only: `409` on mutations.)*

**Frontend — MUST**

- [x] Create task listing component. *(`TaskCard.jsx` and `TasksPage.jsx`.)*
- [x] Create task creation form. *(`TaskFormModal.jsx`.)*
- [x] Create task editing form.
- [x] Implement task deletion. *(Danger `ConfirmDialog` shown only to owner/creator.)*
- [x] Display task status.
- [x] Display task priority.
- [x] Display due dates. *(Including `Overdue` badge; never on `Completed` tasks.)*
- [x] Implement status changes. *(Quick status selector calling `PATCH /api/tasks/:id/status`.)*
- [x] Implement task filtering and search. *(`TaskFilters.jsx` with debounced search, filters, sorting, and clear filters.)*
- [x] Organize tasks by project. *(Grouped by project on `/tasks` and integrated live inside `/projects/:id`.)*

**Task Statuses**

- Todo
- In Progress
- In Review
- Completed

**Task Priorities**

- Low
- Medium
- High
- Urgent

### Dependencies

Phase 3 complete.

### Expected Output

A fully functional task management module.

### Definition of Done

- Users can create tasks.
- Users can view tasks.
- Users can edit tasks.
- Users can delete tasks.
- Users can update task status and priority.
- Tasks are associated with the correct project.
- Unauthorized task operations are rejected.
- Changes persist in MongoDB.

*(Verified: `server/tests/task.test.js` 7/7 passed, ESLint/build passed, and populated-task browser verification performed for create, edit, status changes, filtering, searching, sorting, and deletion.)*

### Testing Requirements

- Test task CRUD operations.
- Test status changes.
- Test priority changes.
- Test invalid due dates.
- Test project-task relationships.
- Test access restrictions.
- Test search and filtering.

---

## Phase 5 — Dashboard and Application Integration

**Objective:** Build the main dashboard and integrate the completed modules into a coherent application.

### Tasks

**Dashboard — MUST**

- [x] Display total projects. *(Includes `archivedProjects` note when > 0.)*
- [x] Display total tasks.
- [x] Display completed tasks.
- [x] Display pending tasks. *(`Todo` + `In Review`.)*
- [x] Display in-progress tasks.
- [x] Display overdue tasks.
- [x] Display recent projects. *(Max 5, ordered by `updatedAt` desc.)*
- [x] Display recent tasks. *(Max 5, ordered by `updatedAt` desc; empty state verified in browser, populated recent-task items verified via `dashboard.test.js`.)*
- [x] Display project progress. *(Overall progress bar + per-project progress bars.)*

**Frontend Integration — MUST**

- [x] Connect dashboard to backend APIs. *(`GET /api/dashboard/stats` via `client/src/services/dashboardService.js`.)*
- [x] Connect project pages to project APIs.
- [x] Connect task pages to task APIs.
- [x] Implement navigation between modules. *(Hardcoded `0` Tasks badge removed from `Sidebar.jsx`.)*
- [x] Implement loading states.
- [x] Implement empty states.
- [x] Implement error states. *(With `Retry` control.)*
- [x] Verify authentication across application pages.

**Collaboration — SHOULD *(Deferred)***

- [ ] Allow users to add existing registered users to projects.
- [ ] Display project members.
- [ ] Allow tasks to be assigned to project members.
- [ ] Enforce membership and assignment permissions.

**Activity Tracking — SHOULD *(Deferred)***

- [ ] Record project creation and updates.
- [ ] Record task creation and updates.
- [ ] Record task status changes.
- [ ] Display recent activity.

### Dependencies

Phases 2, 3, and 4 complete.

### Expected Output

A connected application with a working dashboard and core user workflows.

### Definition of Done

- Dashboard displays accurate data from MongoDB.
- Project and task modules work together.
- Navigation works correctly.
- Loading, empty, and error states are handled.
- Authentication is maintained across protected pages.
- SHOULD features are implemented only if the MUST features are stable.

*(Verified: `server/tests/dashboard.test.js` 4/4 passed — total backend suite **4 files, 27/27 passed**; ESLint/build passed; live Dashboard browser verification passed after backend restart.)*

### Testing Requirements

- Verify dashboard statistics against database records.
- Test navigation.
- Test project and task workflows together.
- Verify dashboard updates after data changes.
- Test collaboration permissions if implemented.
- Test activity records if implemented.

---

## Phase 6 — Testing, Security, and Bug Fixing

**Objective:** Verify application stability, correctness, and security before submission.

### Tasks

**Functional Testing — MUST**

- [x] Test registration and login. *(Automated + manual.)*
- [x] Test logout. *(Automated + manual.)*
- [x] Test project CRUD operations. *(Automated + manual; archive/restore only.)*
- [x] Test task CRUD operations. *(Automated + manual.)*
- [x] Test task status and priority updates. *(Automated + manual.)*
- [x] Test dashboard statistics. *(Automated + live browser verification.)*
- [x] Test project and task permissions. *(Automated across `owner`, `member`, `outsider`.)*
- [x] Test invalid form submissions. *(Automated + manual validation.)*

**Security Testing — MUST**

- [x] Verify password hashing. *(Tested in `auth.test.js` using `bcryptjs`.)*
- [x] Verify protected API routes. *(Tested across all 4 suites.)*
- [x] Verify authorization checks. *(Tested across project, task, and dashboard suites.)*
- [x] Verify environment variables are not exposed. *(`.env` ignored by Git; not committed in `5c2e26e`.)*
- [x] Verify CORS configuration. *(Runtime HTTP headers and preflight verified `2026-12-27`.)*
- [x] Verify authentication cookie settings. *(`HttpOnly`, `Path=/`, `Max-Age` aligned with JWT expiry.)*
- [x] Verify backend input validation. *(Automated across auth, project, and task suites.)*
- [x] Verify sensitive fields are excluded from responses. *(Verified `password`, `authVersion`, and dashboard emails excluded.)*

**UI Testing — MUST**

- [ ] Test desktop layouts. *(Partially verified; full final cross-viewport pass pending.)*
- [ ] Test tablet layouts.
- [ ] Test mobile layouts.
- [x] Verify forms and navigation.
- [x] Verify loading and error states. *(Minor note: Dashboard error banner currently renders above `0` fallback cards. Error and empty states observed; transient loading spinner not captured in browser without throttling.)*
- [ ] Fix major UI inconsistencies.

**Code Quality — SHOULD**

- [ ] Remove unused code.
- [ ] Review duplicate logic.
- [ ] Review API error handling.
- [x] Add tests for important business logic. *(4 backend test files, 27/27 passed.)*
- [x] Review console errors and warnings. *(0 console errors observed in Phase 5 browser verification.)*

### Dependencies

Phase 5 complete.

### Expected Output

A stable and tested application ready for demonstration.

### Definition of Done

- All critical user workflows work.
- No known critical bugs remain.
- Important validation and authorization checks work.
- Relevant tests pass.
- The application runs without major runtime errors.
- Known limitations are documented.

### Testing Requirements

- Run the available automated test suite.
- Perform manual end-to-end testing.
- Test both successful and unsuccessful scenarios.
- Verify the final application in a browser.
- Record actual test results.

---

## Phase 7 — Documentation and Assessment Preparation

**Objective:** Prepare the GitHub repository and evidence required for the assessment.

### Tasks

**Project Documentation — MUST**

- [x] Create or update `README.md`. *(Updated `2026-12-27`; pending commit.)*
- [x] Add project description.
- [x] Document key features.
- [x] Document the MERN technology stack.
- [x] Explain the system architecture.
- [x] Add installation instructions.
- [x] Add frontend setup instructions.
- [x] Add backend setup instructions.
- [x] Document environment variables.
- [ ] Add screenshots.
- [x] Document known limitations.

**Code0 Documentation — MUST**

- [x] Update `docs/CODE0_USAGE.md`. *(Historical `2026-12-26` snapshot exists; left untouched until after submission as instructed.)*
- [ ] Record 3–5 genuine Code0 development activities. *(5 activities recorded in `2026-12-26` snapshot; Activity 1 marked incomplete/unchecked.)*
- [x] Explain what Code0 suggested or implemented.
- [x] Explain what was independently verified.
- [x] Record the final outcome of each activity.
- [x] Do not fabricate AI usage or verification.

**GitHub — MUST**

- [ ] Review repository contents.
- [ ] Remove accidental secrets and unnecessary files.
- [x] Verify `.gitignore`.
- [ ] Commit all final changes. *(App code committed in `5c2e26e`; updated docs pending commit.)*
- [ ] Push changes to the public GitHub repository. *(`5c2e26e` pushed; docs commit pending.)*
- [ ] Verify the README renders correctly.

**Demonstration — MUST**

- [x] Prepare a working application.
- [ ] Prepare sample project data. *(1 active project exists.)*
- [ ] Prepare sample tasks.
- [ ] Verify the main workflows.
- [ ] Prepare a short feature demonstration.

### Dependencies

Phase 6 complete.

### Expected Output

A public GitHub repository with complete documentation and a demonstrable application.

### Definition of Done

- README is complete.
- Setup instructions are accurate.
- Screenshots are included.
- Code0 usage evidence is truthful and complete.
- Public repository contains the final verified code.
- Application can be demonstrated successfully.

---

## Phase 8 — Deployment (Optional)

**Objective:** Deploy DevTrack if sufficient time remains after the functional MVP and assessment documentation are complete.

### Tasks

- [ ] Configure MongoDB Atlas production database.
- [ ] Deploy Express backend to Render.
- [ ] Deploy React frontend to Vercel.
- [ ] Configure production environment variables.
- [ ] Configure production CORS and cookies.
- [ ] Verify frontend-backend communication.
- [ ] Test authentication in production.
- [ ] Test core project and task workflows.

### Dependencies

Phase 7 complete.

### Expected Output

A publicly accessible deployed application.

### Definition of Done

- Frontend loads successfully.
- Backend APIs are accessible.
- Database connection works.
- Authentication works in production.
- Core workflows pass production smoke tests.

### Testing Requirements

- Test production login and logout.
- Test project creation.
- Test task creation and updates.
- Verify production environment configuration.
- Verify there are no exposed secrets.

**Important:** Deployment must not delay assessment submission. A fully functional local application with a clear demonstration is preferable to an incomplete deployment.

---

## Deferred Features — Future Development

The following features are outside the essential assessment MVP and must not interrupt the core development phases.

- Project member management & task assignment (`SHOULD`, deferred from Phase 5).
- Activity tracking & `/activity` timeline (`SHOULD`, deferred from Phase 5).
- Visual / drag-and-drop Kanban board.
- Real-time collaboration.
- Real-time notifications.
- Email invitations.
- Task comments and discussions.
- Advanced analytics and reports.
- Gantt charts and timeline views.
- File attachments.
- GitHub integration.
- Slack integration.
- Calendar integration.
- AI-powered task suggestions.
- Progressive Web App support.
- Advanced role-based access control.

---

## Development Completion Criteria

DevTrack is considered assessment-ready when:

- [x] The application uses the required MERN stack.
- [x] Users can register, log in, and log out.
- [x] Authentication and authorization work correctly.
- [x] Users can create and manage projects. *(Archive/restore only.)*
- [x] Users can create and manage tasks.
- [x] Task status and priority can be updated.
- [x] Dashboard statistics display meaningful data.
- [x] Data persists in MongoDB. *(Local MongoDB verified; Atlas unresolved.)*
- [x] Input validation and error handling work.
- [x] Critical workflows have been tested. *(4 backend test files, 27/27 passed + manual browser checks.)*
- [ ] The public GitHub repository is updated. *(`5c2e26e` pushed; docs commit pending.)*
- [x] README documentation is complete. *(Updated locally; pending commit and render check.)*
- [ ] 3–5 genuine Code0 usage activities are documented. *(Snapshot exists in `docs/CODE0_USAGE.md`; Activity 1 unchecked.)*
- [x] Known limitations are disclosed.
- [ ] The developer can explain the implementation.

## Final Development Rule

**Do not move to the next phase simply because the code has been generated.**

A phase is complete only after:

1. Implementation is finished.
2. The application or affected module runs.
3. Relevant tests are performed.
4. Errors are fixed or documented.
5. Changes are reviewed.
6. Project status is updated in `memory.md`.

The priority is a working, understandable, tested MERN application delivered before the assessment deadline — not the largest possible feature set.
