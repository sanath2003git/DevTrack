# DevTrack

**A MERN-based Developer Task and Project Management System.**

DevTrack is a web application designed to help individual developers and small development teams organize projects, manage tasks, track progress, and collaborate efficiently.

The goal is to provide a centralized workspace where developers can manage their development work without relying on multiple disconnected tools.

## Project Status

**Currently in development.**

The project documentation and initial planning are complete. Application implementation is the next stage.

## Features

The following features are planned for DevTrack:

### Authentication
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Protected application routes.

### Dashboard
- Overview of projects and tasks.
- Completed, pending, and in-progress task statistics.
- Overdue task tracking.
- Project progress overview.

### Project Management
- Create, view, update, and manage projects.
- Set project descriptions and deadlines.
- Track project progress.
- Organize tasks under projects.

### Task Management
- Create, update, and delete tasks.
- Assign tasks to projects and users.
- Set task priorities and due dates.
- Track task status.

### Task Organization
- Todo
- In Progress
- In Review
- Completed

### Priorities
- Low
- Medium
- High
- Urgent

### Search and Filtering
- Search tasks and projects.
- Filter tasks by status and priority.
- Identify overdue tasks.

### Basic Team Collaboration
- Share projects with other registered users.
- Assign tasks to team members.
- Manage access to shared projects.

### Activity Tracking
- Track important project and task updates.
- Maintain a basic activity history.

*Features will be implemented incrementally. Some optional features may be adjusted according to the project timeline.*

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Routing | React Router DOM |
| API Testing | Postman |
| Version Control | Git and GitHub |

## Architecture

DevTrack follows a client-server architecture.

- **Frontend:** React application responsible for the user interface.
- **Backend:** Express.js application responsible for REST APIs and business logic.
- **Database:** MongoDB stores application data.
- **Authentication:** JWT-based authentication protects private resources.

### Planned Project Structure

```text
DevTrack/
│
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── validators/
│   │   └── utils/
│   └── package.json
│
├── docs/
│   └── CODE0_USAGE.md
│
├── PRD.md
├── architecture.md
├── rules.md
├── phases.md
├── design.md
├── memory.md
├── .gitignore
├── .env.example
└── README.md
```

*This is the planned structure. It will be updated as implementation progresses.*

## Getting Started

### Prerequisites

The following tools will be required:

- Node.js and npm
- MongoDB or MongoDB Atlas account
- Git
- Visual Studio Code

### Installation

Application installation and execution instructions will be added after the frontend and backend foundations are implemented.

The setup documentation will include:

1. Cloning the repository.
2. Installing frontend dependencies.
3. Installing backend dependencies.
4. Configuring environment variables.
5. Connecting to MongoDB.
6. Running the frontend and backend.

## Development Roadmap

DevTrack is being developed in the following phases:

- [x] Phase 0 — Repository setup and project documentation.
- [ ] Phase 1 — Frontend, backend, and database foundation.
- [ ] Phase 2 — Authentication and authorization.
- [ ] Phase 3 — Project management.
- [ ] Phase 4 — Task management.
- [ ] Phase 5 — Dashboard and application integration.
- [ ] Phase 6 — Testing, security, and bug fixing.
- [ ] Phase 7 — Documentation and assessment preparation.
- [ ] Phase 8 — Deployment (optional).

## Screenshots and Demo

Screenshots and application demonstrations will be added after the main application features are implemented.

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

Testing will cover the application's major workflows, including:

- User registration and login.
- Authentication and protected routes.
- Project creation and management.
- Task creation and updates.
- Task status and priority changes.
- Search and filtering.
- API validation and error handling.

Testing results will be documented as implementation progresses.

## Known Limitations

Current limitations will be documented after implementation and testing.

Planned advanced features such as real-time collaboration, notifications, file attachments, and external integrations are outside the initial MVP scope.

## Project Documentation

The following documents guide the development process:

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