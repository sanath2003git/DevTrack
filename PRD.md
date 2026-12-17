# Product Requirements Document (PRD)

## Project Overview

**DevTrack** is a web-based Developer Task and Project Management System built using the MERN stack.

The application helps individual developers and small software development teams organise projects, manage tasks, monitor progress, and keep track of deadlines through a centralised workspace.

DevTrack aims to provide a simple, structured, and accessible alternative to complicated project management tools, with a workflow designed around the everyday needs of software developers.

**Product Type:** Full-stack web application  
**Target Audience:** Individual developers and small development teams  
**Primary Platform:** Web  
**Technology Stack:** MongoDB, Express.js, React.js, Node.js (MERN)

---

## Problem Statement

Developers frequently manage multiple projects, tasks, deadlines, and priorities simultaneously.

Individual developers may use scattered notes, spreadsheets, or personal task applications to track their work. Small development teams often rely on multiple communication channels and disconnected tools to coordinate responsibilities and monitor project progress.

These approaches can lead to:

- Poor visibility into ongoing work.
- Forgotten tasks and missed deadlines.
- Difficulty prioritising development activities.
- Unclear task ownership and responsibilities.
- Difficulty monitoring project progress.
- Scattered project-related information.

DevTrack addresses these problems by providing a centralised platform where users can create projects, organise tasks, assign responsibilities, track progress, and monitor their work.

---

## Target Users

### Primary Users: Individual Developers

Developers who manage personal projects, learning projects, freelance work, or multiple development activities.

Their needs include:

- Organising multiple projects.
- Creating and prioritising tasks.
- Tracking personal progress.
- Monitoring deadlines.
- Viewing completed and pending work.

### Secondary Users: Small Development Teams

Small groups of developers collaborating on shared software projects.

Their needs include:

- Creating shared projects.
- Adding team members to projects.
- Assigning tasks to members.
- Monitoring task ownership and progress.
- Tracking deadlines and project activity.

**Product principle:** DevTrack must remain useful for an individual developer while supporting collaboration when multiple users work together.

---

## Goals

1. Provide a centralised workspace for managing software development projects and tasks.
2. Allow users to create, organise, update, and monitor multiple projects.
3. Provide an intuitive task management workflow with statuses and priorities.
4. Support both personal projects and shared team projects.
5. Allow users to assign tasks and understand task ownership.
6. Provide a dashboard showing meaningful project and task statistics.
7. Make project progress and upcoming deadlines easy to understand.
8. Maintain secure access to user and project data.
9. Deliver a responsive, easy-to-use web application.
10. Demonstrate maintainable full-stack development using the MERN stack.

---

## Non-Goals

The initial version of DevTrack will NOT attempt to become a complete enterprise project management platform.

The following are outside the initial release scope:

- A full IDE or code editor.
- Source code hosting or Git repository management.
- Real-time collaborative code editing.
- Real-time chat or video conferencing.
- Complex enterprise role and permission management.
- Advanced billing, subscriptions, or payment processing.
- AI-powered task generation or AI project planning.
- Native Android or iOS applications.
- Complex Gantt charts and resource scheduling.
- Third-party integrations such as Jira, Slack, and GitHub.
- Offline-first synchronisation.

These features may be considered for future releases.

---

## Core Features

### 1. User Authentication and Account Management

- User registration.
- User login and logout.
- Secure password hashing.
- JWT-based authentication.
- Protected application routes.
- Retrieve the currently authenticated user's profile.
- Prevent unauthorised access to protected resources.

### 2. Dashboard

- Display total projects.
- Display total tasks.
- Display completed tasks.
- Display pending and in-progress tasks.
- Display overdue tasks.
- Show recently updated tasks.
- Provide quick actions for creating projects and tasks.
- Display project and task progress.

Dashboard statistics must be calculated using actual application data rather than hardcoded values.

### 3. Project Management

- Create projects.
- View projects accessible to the user.
- View individual project details.
- Edit project information.
- Archive or delete projects.
- Add a project description.
- Set project deadlines.
- Track project status.
- Display project task counts and completion progress.
- Identify the project owner.

### 4. Task Management

- Create tasks within projects.
- View tasks.
- Edit task details.
- Delete tasks.
- Set task descriptions.
- Assign task priorities.
- Set task due dates.
- Assign tasks to project members.
- Identify the task creator.
- Track task creation and update dates.
- Associate every task with its project.

### 5. Kanban Task Board

Provide a visual board for tracking task progress.

The initial workflow will contain four statuses:

- **Todo**
- **In Progress**
- **In Review**
- **Completed**

Users should be able to change task statuses and see the updated status reflected in the application and database.

### 6. Task Priority Management

Each task must support four priority levels:

- Low
- Medium
- High
- Urgent

Users should be able to identify and filter important tasks.

### 7. Search, Filtering, and Sorting

- Search tasks by title.
- Filter tasks by project.
- Filter tasks by status.
- Filter tasks by priority.
- Identify overdue tasks.
- Sort tasks by creation date or due date.

### 8. Basic Team Collaboration

- Support shared projects.
- Allow project owners to add existing registered users as project members.
- Assign tasks to project members.
- Display task creators and assignees.
- Restrict project and task access to authorised users.

Team invitations, email notifications, and advanced permission management are not part of the initial release.

### 9. Activity Tracking

Record important project and task activities, such as:

- Project creation.
- Task creation.
- Task updates.
- Task status changes.
- Task priority changes.
- Task assignment changes.

Display a basic recent activity timeline.

### 10. Validation and Error Handling

- Validate required fields.
- Validate email addresses.
- Prevent duplicate user registration.
- Validate task and project data.
- Handle invalid IDs and missing resources.
- Display useful error messages.
- Handle authentication and authorisation failures.
- Provide loading, empty, and error states in the frontend.

---

## User Stories

### Individual Developer

- As an individual developer, I want to create personal projects so that I can organise my development work.
- As an individual developer, I want to create tasks within projects so that I can break down larger activities into manageable work.
- As an individual developer, I want to set priorities and deadlines so that I can focus on important tasks.
- As an individual developer, I want to view my dashboard so that I can understand my overall progress.
- As an individual developer, I want to move tasks between workflow statuses so that I can track my work.

### Small Development Team Member

- As a team member, I want to access shared projects so that I can collaborate with other developers.
- As a project owner, I want to add registered users to a project so that we can work together.
- As a project owner, I want to assign tasks to team members so that responsibilities are clear.
- As a team member, I want to view tasks assigned to me so that I know what work I am responsible for.
- As a team member, I want to update task progress so that other project members can understand the current state of work.

### General User

- As a user, I want secure authentication so that my project data is protected.
- As a user, I want to search and filter tasks so that I can find relevant work quickly.
- As a user, I want to see recent activities so that I can understand what has changed.

---

## Functional Requirements

Requirements are classified as:

- **MUST:** Required for the initial functional release.
- **SHOULD:** Important, but may be deferred if necessary.
- **COULD:** Optional enhancement.

### Authentication

- `FR-01` — MUST allow users to register using their name, email, and password.
- `FR-02` — MUST prevent registration with an already registered email.
- `FR-03` — MUST securely hash user passwords.
- `FR-04` — MUST allow registered users to log in.
- `FR-05` — MUST protect authenticated API endpoints.
- `FR-06` — MUST allow users to log out.
- `FR-07` — SHOULD provide access to the authenticated user's profile.

### Projects

- `FR-08` — MUST allow authenticated users to create projects.
- `FR-09` — MUST display projects accessible to the authenticated user.
- `FR-10` — MUST allow project owners to update project information.
- `FR-11` — MUST allow project owners to archive or delete projects.
- `FR-12` — MUST restrict project access to authorised users.
- `FR-13` — SHOULD display project progress and task counts.

### Tasks

- `FR-14` — MUST allow users to create tasks within authorised projects.
- `FR-15` — MUST allow users to view accessible tasks.
- `FR-16` — MUST allow authorised users to update tasks.
- `FR-17` — MUST allow authorised users to delete tasks.
- `FR-18` — MUST support four task statuses.
- `FR-19` — MUST support four task priority levels.
- `FR-20` — MUST support task due dates.
- `FR-21` — SHOULD allow task assignment to project members.

### Dashboard and Workflow

- `FR-22` — MUST display project and task statistics.
- `FR-23` — MUST reflect actual database values in dashboard statistics.
- `FR-24` — MUST allow users to update task statuses.
- `FR-25` — SHOULD provide a visual Kanban board.
- `FR-26` — SHOULD support task search and filtering.
- `FR-27` — COULD provide activity history.

### Collaboration

- `FR-28` — SHOULD support shared projects.
- `FR-29` — SHOULD allow project owners to add existing registered users.
- `FR-30` — SHOULD allow task assignment to project members.
- `FR-31` — MUST enforce project membership and ownership permissions.

### General

- `FR-32` — MUST validate incoming data on the backend.
- `FR-33` — MUST return consistent API error responses.
- `FR-34` — MUST persist application data in MongoDB.
- `FR-35` — MUST provide a responsive frontend.

---

## Non-Functional Requirements

### Performance

- Common application interactions should respond promptly under normal development and demonstration conditions.
- Database queries should retrieve only the data required for the requested operation.
- The frontend should avoid unnecessary API requests and repeated rendering.

### Security

- Passwords must never be stored in plaintext.
- Authentication must use securely handled JWTs.
- Secrets and database credentials must be stored in environment variables.
- Backend APIs must validate and sanitise user input.
- Users must not be able to access or modify another user's unauthorised data.
- Authentication and authorisation must be enforced on the backend, not just in the frontend.

### Reliability

- Application errors should be handled gracefully.
- Failed API requests should return meaningful responses.
- Invalid operations must not corrupt stored data.
- Important user changes must persist in MongoDB.

### Usability

- The interface should be simple and consistent.
- Common actions should be easy to discover.
- Forms should provide clear validation feedback.
- The application should provide loading, empty, success, and error states.

### Maintainability

- Frontend and backend code must have clear separation of responsibilities.
- Components and API routes should be organised logically.
- Reusable logic should be separated into appropriate modules.
- Code should follow consistent naming and formatting conventions.

### Responsiveness

- The application should work on desktop, tablet, and mobile screen sizes.
- Core project and task management workflows should remain usable on smaller screens.

---

## Success Metrics

The initial release will be considered successful when:

1. A new user can register and log in successfully.
2. An authenticated user can create, view, update, and archive or delete projects.
3. Users can create, view, update, and delete tasks.
4. Task status and priority changes persist in MongoDB.
5. Dashboard statistics reflect the actual stored data.
6. Unauthorised users cannot access another user's protected project data.
7. Shared project members can access permitted project information.
8. Invalid inputs produce meaningful validation errors.
9. Major application workflows pass manual or automated testing.
10. The application can be installed and run using the documented instructions.

---

## Constraints

- The application MUST use the MERN stack:
  - MongoDB
  - Express.js
  - React.js
  - Node.js
- The frontend must use React.
- The backend must use Node.js and Express.js.
- MongoDB must be the primary application database.
- The application must be maintained in a public GitHub repository.
- The project must be documented sufficiently for another developer to run it.
- The initial implementation must remain achievable within the Frigga Cloud practical assessment deadline.
- The mandatory Code0 VS Code extension must be used and its actual development contributions documented.
- Development must prioritise a working, understandable, and testable MVP over unnecessary complexity.

---

## Assumptions

- Users have access to a modern web browser.
- Users have an internet connection for the hosted application.
- Users can register using a unique email address.
- Team members must have registered DevTrack accounts before being added to shared projects.
- A project has one owner and may have multiple members.
- Project owners control project membership.
- Tasks belong to one project.
- Tasks may be assigned to eligible project members.
- The initial version will use a straightforward project membership and permission model.

---

## Future Scope

The following features may be considered after the initial release:

- Email-based team invitations.
- In-app notifications.
- Task comments and discussions.
- Real-time collaboration.
- Drag-and-drop Kanban interactions.
- Advanced project analytics.
- Gantt charts and timeline views.
- File attachments.
- GitHub integration.
- Slack integration.
- Calendar integration.
- Custom task workflows.
- Advanced team roles and permissions.
- AI-powered task suggestions and project summaries.
- Progressive Web App support.

---

## Release Scope

The first release prioritises:

1. Authentication.
2. Project management.
3. Task management.
4. Task statuses and priorities.
5. Dashboard statistics.
6. Basic Kanban workflow.
7. Basic shared project collaboration.
8. Backend validation and access control.
9. Testing and documentation.

Optional enhancements must not delay the delivery of the functional initial release.

---

**Document Status:** Draft for review  
**Project:** DevTrack  
**Version:** 1.0