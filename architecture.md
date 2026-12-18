# System Architecture

## 1. Architecture Overview

DevTrack is a full-stack Developer Task and Project Management System built using the MERN stack.

The application supports individual developers and small development teams in managing projects, tasks, priorities, deadlines, progress, and activity history.

The system follows a client-server architecture:

- **Frontend:** React.js with Vite.
- **Backend:** Node.js with Express.js.
- **Database:** MongoDB with Mongoose.
- **Authentication:** JWT-based authentication with bcrypt password hashing.
- **Communication:** RESTful APIs using JSON.

The frontend communicates with the backend through HTTP requests. The backend validates requests, executes business logic, checks permissions, and interacts with MongoDB.

### High-Level System Architecture

```mermaid
graph TD
    User[User / Developer] --> Browser[React Frontend]
    Browser -->|HTTP / JSON| API[Express REST API]
    API --> Auth[Authentication Middleware]
    API --> Validation[Request Validation]
    API --> Services[Business Logic / Services]
    Services --> Models[Mongoose Models]
    Models --> DB[(MongoDB Atlas)]
    API --> Response[JSON Response]
    Response --> Browser
```

### Request and Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as React Frontend
    participant Server as Express Backend
    participant DB as MongoDB

    User->>Client: Performs an action
    Client->>Server: Sends API request
    Server->>Server: Authenticate and validate request
    Server->>Server: Check permissions
    Server->>DB: Execute database operation
    DB-->>Server: Return result
    Server-->>Client: Send JSON response
    Client-->>User: Update interface
```

## 2. Technology Stack

### Frontend

- **Framework:** React.js
- **Build Tool:** Vite
- **Language:** JavaScript (ES Modules)
- **Styling:** Tailwind CSS
- **Routing:** React Router DOM
- **HTTP Client:** Axios
- **State Management:** React Context API and React Hooks

### Backend

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** JavaScript (ES Modules)
- **API Architecture:** RESTful APIs
- **Validation:** express-validator
- **Authentication:** JSON Web Tokens (JWT)
- **Password Hashing:** bcrypt

### Database

- **Database:** MongoDB Atlas
- **ODM:** Mongoose

### Development and Testing

- **Version Control:** Git and GitHub
- **Git Interface:** GitHub Desktop
- **Code Editor:** Visual Studio Code
- **AI Development Assistant:** Code0 VS Code Extension
- **API Testing:** Postman
- **Backend Testing:** Vitest and Supertest
- **Frontend Testing:** Vitest and React Testing Library

Only install additional dependencies when they are needed and approved.

## 3. Application Flow

1. A user opens DevTrack through a web browser.
2. The React frontend displays the appropriate page.
3. The user performs an action, such as creating a project or updating a task.
4. The frontend sends an HTTP request to the Express backend.
5. Authentication middleware verifies the user's identity.
6. Validation middleware checks the incoming data.
7. Permission checks confirm that the user can perform the requested action.
8. Controllers and services execute the business logic.
9. Mongoose communicates with MongoDB.
10. The backend returns a structured JSON response.
11. The frontend updates the interface based on the response.

## 4. System Components

### AuthModule

Responsible for:

- User registration.
- User login and logout.
- Password hashing and verification.
- JWT generation and verification.
- Protected routes.
- Current user information.

### ProjectModule

Responsible for:

- Creating projects.
- Retrieving project information.
- Updating project details.
- Archiving or deleting projects.
- Managing project ownership and membership.
- Tracking project progress.

### TaskModule

Responsible for:

- Creating tasks.
- Retrieving tasks.
- Updating task information.
- Deleting tasks.
- Assigning tasks to users.
- Managing task status and priority.
- Tracking due dates.

### DashboardModule

Responsible for:

- Displaying project statistics.
- Showing task statistics.
- Showing completed and pending tasks.
- Identifying overdue tasks.
- Displaying recent activity.
- Showing project progress.

### ActivityModule

Responsible for:

- Recording important project activities.
- Recording task creation and updates.
- Tracking status and priority changes.
- Tracking task assignments.
- Displaying activity history.

### CollaborationModule

Responsible for:

- Adding existing registered users to projects.
- Managing project membership.
- Assigning tasks to project members.
- Enforcing project access permissions.

## 5. Frontend Architecture

The frontend uses React.js with Vite and JavaScript.

### Folder Structure

```text
client/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   └── tasks/
│   ├── pages/
│   ├── context/
│   ├── hooks/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

### Frontend Responsibilities

- Render the user interface.
- Handle navigation and routing.
- Manage application state.
- Communicate with backend APIs.
- Display loading, success, empty, and error states.
- Perform basic client-side validation.
- Protect authenticated pages through route guards.

### Frontend Guidelines

- Use reusable React components.
- Keep components focused on a single responsibility.
- Separate API calls from UI components.
- Use React Context for shared authentication state.
- Use React Hooks for component-level state.
- Avoid unnecessary prop drilling.
- Maintain responsive layouts for desktop, tablet, and mobile.

## 6. Backend Architecture

The backend uses Node.js and Express.js.

### Folder Structure

```text
server/
├── src/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── middleware/
│   ├── validators/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── tests/
├── package.json
└── .env.example
```

### Backend Responsibilities

- Handle HTTP requests.
- Authenticate users.
- Authorize protected operations.
- Validate request data.
- Execute business logic.
- Interact with MongoDB.
- Handle application errors.
- Return consistent JSON responses.

### Backend Request Flow

```text
Client Request
      |
      v
Express Router
      |
      v
Authentication Middleware
      |
      v
Authorization / Permission Checks
      |
      v
Request Validation
      |
      v
Controller
      |
      v
Service Layer
      |
      v
Mongoose Model
      |
      v
MongoDB
```

Controllers should handle HTTP-related logic. Services should contain reusable business logic. Database operations should be performed through Mongoose models.

## 7. Database Architecture

DevTrack uses MongoDB with Mongoose.

The initial database design contains four primary collections.

### User Collection

Stores registered user information.

Fields:

- `_id`
- `name`
- `email`
- `password`
- `createdAt`
- `updatedAt`

Requirements:

- Email must be unique.
- Passwords must be hashed before storage.
- Password hashes must never be returned in API responses.

### Project Collection

Stores project information.

Fields:

- `_id`
- `name`
- `description`
- `owner`
- `members`
- `status`
- `deadline`
- `createdAt`
- `updatedAt`

Relationships:

- Every project has one owner.
- A project can have multiple members.
- Members reference registered User documents.

### Task Collection

Stores individual task information.

Fields:

- `_id`
- `title`
- `description`
- `project`
- `createdBy`
- `assignedTo`
- `status`
- `priority`
- `dueDate`
- `createdAt`
- `updatedAt`

Relationships:

- Every task belongs to a project.
- Every task has a creator.
- A task may have an assigned user.
- Project and user references use MongoDB ObjectIds.

Task statuses:

- Todo
- In Progress
- In Review
- Completed

Task priorities:

- Low
- Medium
- High
- Urgent

### Activity Collection

Stores important project and task activities.

Fields:

- `_id`
- `project`
- `task`
- `user`
- `action`
- `details`
- `createdAt`

Activities may include:

- Project created.
- Project updated.
- Task created.
- Task updated.
- Task status changed.
- Task priority changed.
- Task assigned.

### Database Guidelines

- Use Mongoose schemas for all collections.
- Define required fields and validation rules.
- Use references for related documents.
- Add indexes for frequently searched fields where appropriate.
- Avoid unnecessary database queries.
- Protect user-specific and project-specific data.
- Never expose password hashes.

## 8. API Architecture

The backend exposes RESTful APIs under:

`/api`

### Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | Log out a user |
| GET | `/api/auth/me` | Get current user |

### Project APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/projects` | Get user's projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/:id` | Get project details |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete or archive a project |
| GET | `/api/projects/:id/members` | Get project members |
| POST | `/api/projects/:id/members` | Add a project member |
| DELETE | `/api/projects/:id/members/:userId` | Remove a project member |

### Task APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | Get tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get task details |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| PATCH | `/api/tasks/:id/status` | Update task status |

### Dashboard and Activity APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard/stats` | Get dashboard statistics |
| GET | `/api/activities` | Get activity history |

Additional endpoints may be introduced only when required and documented.

### API Response Format

Successful response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

Use appropriate HTTP status codes, including:

- `200` – Successful request.
- `201` – Resource created.
- `400` – Invalid request.
- `401` – Authentication required.
- `403` – Permission denied.
- `404` – Resource not found.
- `409` – Resource conflict.
- `500` – Internal server error.

## 9. Authentication and Security

Authentication uses JSON Web Tokens (JWT).

Password security:

- Hash passwords using bcrypt.
- Never store plain-text passwords.
- Never return password hashes to the frontend.

Session security:

- Use protected API routes.
- Verify JWTs on authenticated requests.
- Prefer HttpOnly cookies for storing authentication tokens.
- Configure secure cookie settings appropriately for deployment.
- Configure CORS to allow only approved frontend origins.
- Implement CSRF protection when using cookie-based authentication.

Authorization:

- Verify project ownership or membership before accessing project resources.
- Only authorized users can modify project information.
- Validate task assignment permissions.
- Never rely only on frontend route protection.

General security:

- Store secrets in environment variables.
- Keep `.env` files out of Git.
- Validate and sanitize incoming data.
- Avoid exposing internal error details in production.
- Apply appropriate rate limiting to authentication endpoints.

## 10. State Management

React Context API and React Hooks are used for application state.

### Authentication State

Stores:

- Current user.
- Authentication status.
- Loading status.
- Login and logout actions.

### Application State

Component-level state manages:

- Form values.
- Search queries.
- Filters.
- Sorting.
- Modal visibility.
- Loading and error states.

Server data should be fetched through the API service layer.

Avoid introducing additional state management libraries unless genuinely necessary.

## 11. Error Handling

### Backend

- Use centralized Express error-handling middleware.
- Validate incoming request data.
- Handle MongoDB errors.
- Handle authentication and authorization errors.
- Return consistent JSON error responses.
- Avoid exposing sensitive information.

### Frontend

- Display meaningful error messages.
- Show loading indicators during API requests.
- Display empty states when no data exists.
- Handle expired authentication sessions.
- Prevent duplicate form submissions where appropriate.

Errors should be handled gracefully without crashing the application.

## 12. Testing Architecture

Testing should cover the most important user workflows.

### Backend Testing

Use Vitest and Supertest where appropriate.

Test:

- User registration.
- User login.
- Invalid credentials.
- Protected routes.
- Project creation and retrieval.
- Task creation and updates.
- Task status changes.
- Authorization restrictions.
- Invalid request data.

### Frontend Testing

Use Vitest and React Testing Library where appropriate.

Test:

- Login and registration forms.
- Dashboard rendering.
- Project forms.
- Task forms.
- Search and filtering.
- Loading and error states.

### Manual Testing

Use Postman and the browser to verify:

- Authentication workflow.
- Project management workflow.
- Task management workflow.
- Dashboard statistics.
- Project member permissions.
- Responsive layouts.

Do not claim tests passed unless they have actually been executed.

## 13. Deployment Architecture

Planned deployment:

- **Frontend:** Vercel.
- **Backend:** Render.
- **Database:** MongoDB Atlas.

The frontend communicates with the deployed backend using the configured API URL.

Deployment must use environment variables for all secrets and service configuration.

Deployment is optional if it threatens completion of the functional assessment MVP. A reliable local demonstration takes priority.

## 14. Environment Variables

### Backend `.env`

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=
JWT_SECRET=
CLIENT_URL=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

### Environment Guidelines

- Never commit `.env` files.
- Provide `.env.example` with placeholder values.
- Never expose backend secrets through frontend environment variables.
- Use different configuration values for development and production.

## 15. Root Project Structure

```text
DevTrack/
├── PRD.md
├── architecture.md
├── rules.md
├── phases.md
├── design.md
├── memory.md
├── client/
├── server/
├── docs/
│   └── CODE0_USAGE.md
├── screenshots/
├── .gitignore
├── .env.example
├── README.md
└── package.json
```

The six project context documents must remain in the repository root so that AI development tools can easily locate them.

## 16. Scalability and Maintainability

- Use modular frontend and backend architecture.
- Keep controllers, services, and models separate.
- Reuse common UI components.
- Add database indexes for frequently queried fields.
- Use pagination for large task and project lists when needed.
- Avoid unnecessary dependencies.
- Keep API responses consistent.
- Write readable and maintainable JavaScript.
- Introduce additional architecture only when the project requires it.

## 17. Architecture Decisions

| ID | Decision | Reason |
|---|---|---|
| ADR-001 | Use MERN stack | Required technology stack and full-stack learning |
| ADR-002 | Use React with Vite | Lightweight frontend development |
| ADR-003 | Use JavaScript ES Modules | Maintain a consistent JavaScript codebase |
| ADR-004 | Use Express REST APIs | Simple client-server communication |
| ADR-005 | Use MongoDB with Mongoose | Flexible document-based data storage |
| ADR-006 | Use JWT authentication | Stateless API authentication |
| ADR-007 | Use bcrypt | Secure password hashing |
| ADR-008 | Use layered backend architecture | Separation of responsibilities |
| ADR-009 | Use React Context API | Simple shared application state |
| ADR-010 | Prefer HttpOnly cookies for JWT storage | Reduce exposure of authentication tokens to client-side scripts |

## 18. Architecture Change Policy

The approved architecture must be followed throughout development.

AI coding tools and developers must:

- Read this document before implementing features.
- Follow the documented folder structure.
- Use only the approved MERN stack.
- Use JavaScript, not TypeScript.
- Avoid introducing unapproved frameworks or libraries.
- Avoid changing database schemas or API contracts without reviewing the impact.
- Explain proposed architectural changes before implementing them.
- Update this document when an approved architectural decision changes.

The architecture should remain simple, understandable, and appropriate for the assessment deadline.