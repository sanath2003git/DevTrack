# Development Phases

> **Development Rule:** Complete and verify one phase before moving to the next. Do not skip phases or start unrelated features before completing the current phase.
>
> **Project:** DevTrack – Developer Task Management System
>
> **Technology:** MongoDB, Express.js, React.js, Node.js (MERN)
>
> **Assessment Deadline:** 18 December 2026, 3:05 PM IST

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
- [ ] Review and commit the context documents. *(Remote push status of all documents other than `PRD.md` and latest updates remains unverified.)*
- [ ] Verify Code0 extension installation. *(Pending direct verification in VS Code.)*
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
- [x] Configure Tailwind CSS. *(Tailwind CSS v4 configured via `@tailwindcss/vite` plugin; global reset/base rules moved into `@layer base`. Visual styling inspection after the `@layer base` change remains pending.)*
- [x] Install React Router DOM and Axios after approval. *(Routes configured for `/`, `/projects`, `/tasks`, `/activity`, `/settings`, and `*` → `/`; Axios service configured with `VITE_API_URL` fallback and `withCredentials: true`.)*
- [x] Create the initial frontend folder structure. *(Includes `client/src/components/dashboard/`.)*
- [x] Create the main application entry point.
- [x] Verify the frontend runs locally. *(Build, lint, dev server startup, and manual browser navigation through the required routes reported working; styling inspection after the `@layer base` change remains pending.)*

**Backend — MUST**

- [x] Initialize the Node.js project. *(Note: `server/package.json` still lists `"main": "index.js"` and `morgan` under `devDependencies`.)*
- [x] Configure Express.js. *(Startup verified against local MongoDB.)*
- [x] Configure ES Modules.
- [ ] Create the backend folder structure. *(Pending verification of all documented subdirectories under `server/src/` and `server/tests/`; `config/` and `models/` exist and are verified.)*
- [x] Configure environment variables. *(`dotenv/config` loaded in `server/src/app.js`; `server/.env.example` and `client/.env.example` created with placeholder values.)*
- [x] Configure CORS and JSON middleware. *(`cors({ origin: clientUrl, credentials: true })` and `express.json()` configured in `server/src/app.js`; credentialed cross-origin CORS runtime behavior has NOT been tested yet.)*
- [x] Create a basic health-check endpoint. *(`GET /api/health` returned the documented successful response against local MongoDB.)*
- [ ] Connect the backend to MongoDB Atlas using Mongoose. *(**Local MongoDB** connection is verified; **MongoDB Atlas** connectivity remains unresolved with `{ name: 'Error', code: 'ECONNREFUSED' }`.)*

**Database — MUST**

- [x] Create the User schema. *(Note: `password` does not yet have `select: false`.)*
- [x] Create the Project schema.
- [x] Create the Task schema.
- [x] Create the Activity schema.
- [x] Define relationships and validation rules. *(Temporary Mongoose validation checks passed for all four models, including valid/invalid fields and populated references, against local MongoDB; temporary records and validation script were cleaned up.)*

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

- [ ] Implement user registration.
- [ ] Validate registration fields.
- [ ] Hash passwords using bcrypt.
- [ ] Implement user login.
- [ ] Verify passwords securely.
- [ ] Generate JWT authentication tokens.
- [ ] Configure HttpOnly authentication cookies.
- [ ] Implement authentication middleware.
- [ ] Implement logout.
- [ ] Implement the current-user endpoint.
- [ ] Protect private API endpoints.

**Frontend — MUST**

- [ ] Create registration page.
- [ ] Create login page.
- [ ] Create authentication context.
- [ ] Create protected route handling.
- [ ] Connect authentication forms to backend APIs.
- [ ] Display authentication errors.
- [ ] Implement logout functionality.

### Dependencies

Phase 1 complete.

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

- [ ] Implement project creation API.
- [ ] Implement project listing API.
- [ ] Implement project details API.
- [ ] Implement project update API.
- [ ] Implement project deletion or archiving.
- [ ] Validate project information.
- [ ] Enforce project ownership permissions.

**Frontend — MUST**

- [ ] Create projects listing page.
- [ ] Create project creation form.
- [ ] Create project details page.
- [ ] Implement project editing.
- [ ] Implement project deletion or archiving.
- [ ] Display project status and deadline.
- [ ] Display project task counts and progress where available.

### Dependencies

Phase 2 complete.

### Expected Output

A working project management module.

### Definition of Done

- Authenticated users can create projects.
- Users can view their projects.
- Project information can be updated.
- Users cannot modify projects they are not authorized to access.
- Project deletion or archiving works correctly.
- Project data persists in MongoDB.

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

- [ ] Implement task creation API.
- [ ] Implement task listing API.
- [ ] Implement task details API.
- [ ] Implement task update API.
- [ ] Implement task deletion API.
- [ ] Implement task status updates.
- [ ] Implement task priority handling.
- [ ] Implement due-date validation.
- [ ] Enforce project and task access permissions.

**Frontend — MUST**

- [ ] Create task listing component.
- [ ] Create task creation form.
- [ ] Create task editing form.
- [ ] Implement task deletion.
- [ ] Display task status.
- [ ] Display task priority.
- [ ] Display due dates.
- [ ] Implement status changes.
- [ ] Implement task filtering and search.
- [ ] Organize tasks by project.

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

- [ ] Display total projects.
- [ ] Display total tasks.
- [ ] Display completed tasks.
- [ ] Display pending tasks.
- [ ] Display in-progress tasks.
- [ ] Display overdue tasks.
- [ ] Display recent projects.
- [ ] Display recent tasks.
- [ ] Display project progress.

**Frontend Integration — MUST**

- [ ] Connect dashboard to backend APIs.
- [ ] Connect project pages to project APIs.
- [ ] Connect task pages to task APIs.
- [ ] Implement navigation between modules.
- [ ] Implement loading states.
- [ ] Implement empty states.
- [ ] Implement error states.
- [ ] Verify authentication across application pages.

**Collaboration — SHOULD**

- [ ] Allow users to add existing registered users to projects.
- [ ] Display project members.
- [ ] Allow tasks to be assigned to project members.
- [ ] Enforce membership and assignment permissions.

**Activity Tracking — SHOULD**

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

- [ ] Test registration and login.
- [ ] Test logout.
- [ ] Test project CRUD operations.
- [ ] Test task CRUD operations.
- [ ] Test task status and priority updates.
- [ ] Test dashboard statistics.
- [ ] Test project and task permissions.
- [ ] Test invalid form submissions.

**Security Testing — MUST**

- [ ] Verify password hashing.
- [ ] Verify protected API routes.
- [ ] Verify authorization checks.
- [ ] Verify environment variables are not exposed.
- [ ] Verify CORS configuration.
- [ ] Verify authentication cookie settings.
- [ ] Verify backend input validation.
- [ ] Verify sensitive fields are excluded from responses.

**UI Testing — MUST**

- [ ] Test desktop layouts.
- [ ] Test tablet layouts.
- [ ] Test mobile layouts.
- [ ] Verify forms and navigation.
- [ ] Verify loading and error states.
- [ ] Fix major UI inconsistencies.

**Code Quality — SHOULD**

- [ ] Remove unused code.
- [ ] Review duplicate logic.
- [ ] Review API error handling.
- [ ] Add tests for important business logic.
- [ ] Review console errors and warnings.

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

- [ ] Create or update `README.md`.
- [ ] Add project description.
- [ ] Document key features.
- [ ] Document the MERN technology stack.
- [ ] Explain the system architecture.
- [ ] Add installation instructions.
- [ ] Add frontend setup instructions.
- [ ] Add backend setup instructions.
- [ ] Document environment variables.
- [ ] Add screenshots.
- [ ] Document known limitations.

**Code0 Documentation — MUST**

- [ ] Update `docs/CODE0_USAGE.md`.
- [ ] Record 3–5 genuine Code0 development activities.
- [ ] Explain what Code0 suggested or implemented.
- [ ] Explain what was independently verified.
- [ ] Record the final outcome of each activity.
- [ ] Do not fabricate AI usage or verification.

**GitHub — MUST**

- [ ] Review repository contents.
- [ ] Remove accidental secrets and unnecessary files.
- [ ] Verify `.gitignore`.
- [ ] Commit all final changes.
- [ ] Push changes to the public GitHub repository.
- [ ] Verify the README renders correctly.

**Demonstration — MUST**

- [ ] Prepare a working application.
- [ ] Prepare sample project data.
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

- Real-time collaboration.
- Real-time notifications.
- Email invitations.
- Task comments and discussions.
- Drag-and-drop Kanban board.
- Advanced analytics and reports.
- Gantt charts and timeline views.
- File attachments.
- GitHub integration.
- Slack integration.
- Calendar integration.
- AI-powered task suggestions.
- Progressive Web App support.
- Advanced role-based access control.

These features can be considered after the assessment MVP is complete.

---

## Development Completion Criteria

DevTrack is considered assessment-ready when:

- [ ] The application uses the required MERN stack.
- [ ] Users can register, log in, and log out.
- [ ] Authentication and authorization work correctly.
- [ ] Users can create and manage projects.
- [ ] Users can create and manage tasks.
- [ ] Task status and priority can be updated.
- [ ] Dashboard statistics display meaningful data.
- [ ] Data persists in MongoDB.
- [ ] Input validation and error handling work.
- [ ] Critical workflows have been tested.
- [ ] The public GitHub repository is updated.
- [ ] README documentation is complete.
- [ ] 3–5 genuine Code0 usage activities are documented.
- [ ] Known limitations are disclosed.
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