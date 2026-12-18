# Project Memory

> This is the living project memory for DevTrack.
>
> Update this document after every significant development task, verified milestone, architectural decision, or important bug fix.
>
> Never mark work as completed unless it has actually been implemented and verified.

## 1. Project Information

- **Project Name:** DevTrack
- **Project Type:** Developer Task and Project Management System
- **Project Status:** Documentation and Planning
- **Technology Stack:** MERN (MongoDB, Express.js, React.js, Node.js)
- **Repository:** https://github.com/sanath2003git/DevTrack
- **Repository Visibility:** Public
- **Development Environment:** Visual Studio Code
- **Version Control:** Git and GitHub Desktop
- **Mandatory AI Extension:** Code0 by Frigga Cloud
- **Assessment Deadline:** 18 December 2026, 3:05 PM IST

## 2. Current Status

- **Current Phase:** Phase 0 — Repository and Project Setup
- **Current Development Stage:** Context documentation
- **Last Updated:** 2026-12-17
- **Overall Health:** Documentation in progress

The GitHub repository has been created and cloned locally.

The product requirements document has been created, committed, and pushed.

The remaining context documents are being prepared before application development begins.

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

## 4. Documentation Status

| Document | Purpose | Status |
|---|---|---|
| `PRD.md` | Product requirements | Created and pushed |
| `architecture.md` | Technical architecture | In progress |
| `rules.md` | AI coding rules | In progress |
| `phases.md` | Development roadmap | In progress |
| `design.md` | Design system | In progress |
| `memory.md` | Project memory | Being initialized |
| `docs/CODE0_USAGE.md` | AI usage evidence | Pending |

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
| Phase 0 | Repository and project setup | In progress |
| Phase 1 | Application foundation and database | Not started |
| Phase 2 | Authentication and authorization | Not started |
| Phase 3 | Project management | Not started |
| Phase 4 | Task management | Not started |
| Phase 5 | Dashboard and integration | Not started |
| Phase 6 | Testing and security | Not started |
| Phase 7 | Documentation and assessment | Not started |
| Phase 8 | Deployment | Optional |

Do not advance a phase until its definition of done in `phases.md` has been satisfied.

## 9. Current Next Steps

1. Complete and verify all six context documents.
2. Commit and push the remaining documentation.
3. Verify Code0 is installed and available in VS Code.
4. Create `docs/CODE0_USAGE.md`.
5. Review the complete repository structure.
6. Begin Phase 1 — Application Foundation and Database.

## 10. Known Issues and Risks

### Current Issues

No application-level bugs have been identified because application development has not started.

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

---

## Final Principle

`memory.md` must always represent the actual state of DevTrack.

It is not a wish list or a record of what AI intends to build.

It is the source of truth for what has been completed, what is in progress, what remains pending, and why important technical decisions were made.