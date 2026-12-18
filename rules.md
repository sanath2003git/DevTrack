# AI Coding Rules

## 1. General Principles

- Prioritize simplicity, readability, maintainability, and performance.
- Follow the approved requirements in `PRD.md`.
- Follow the technical decisions and folder structures in `architecture.md`.
- Follow the implementation sequence in `phases.md`.
- Follow the visual guidelines in `design.md`.
- Check `memory.md` for the latest project status and decisions.
- Prefer existing project patterns over introducing new approaches.
- Implement only the features requested for the current development phase.
- Do not add unnecessary complexity or overengineer solutions.
- Write code that a developer with beginner-to-intermediate programming experience can understand and maintain.

## 2. Mandatory Context Review

Before starting any development task, AI coding tools must:

1. Read `PRD.md`.
2. Read `architecture.md`.
3. Read `rules.md`.
4. Read `phases.md`.
5. Read `design.md`.
6. Read `memory.md`.
7. Inspect the relevant existing source files before making changes.

If any context document is missing or outdated, identify the issue before proceeding.

Do not assume that previous AI-generated code or suggestions are automatically correct.

## 3. Code Quality Rules

- Use JavaScript ES Modules throughout the project.
- Do not introduce TypeScript or `.ts` / `.tsx` files.
- Use clear and meaningful variable, function, and component names.
- Keep functions focused on a single responsibility.
- Avoid unnecessary code duplication.
- Use reusable components and utilities where appropriate.
- Avoid deeply nested conditional logic.
- Use `async/await` for asynchronous operations.
- Remove unused imports and variables.
- Avoid unnecessary comments that simply repeat the code.
- Add comments when explaining non-obvious logic.
- Prefer readable code over unnecessarily clever implementations.

## 4. Architecture Rules

- Follow the architecture documented in `architecture.md`.
- Maintain the separation between frontend and backend.
- Keep frontend API communication inside the service layer.
- Keep backend HTTP handling inside controllers.
- Keep reusable business logic inside service modules.
- Keep database operations inside Mongoose models or appropriate service functions.
- Keep authentication and authorization logic inside middleware and related backend modules.
- Do not introduce new architectural patterns without approval.
- Do not move files or restructure directories without explaining the reason and obtaining approval.
- Do not bypass the backend for operations that require database access or authorization.

## 5. File Modification Rules

- Inspect existing files before modifying them.
- Modify only files necessary for the requested task.
- Do not rewrite working code outside the requested scope.
- Do not delete existing files without explicit approval.
- Do not delete existing comments, TODOs, or tests without approval.
- Do not overwrite existing functionality without explaining the impact.
- Do not change exported function signatures without checking dependent components and call sites.
- Preserve existing working functionality when adding new features.
- Do not create duplicate components, utilities, services, or configuration files.
- Explain any unavoidable changes to existing functionality before implementing them.

## 6. Naming Conventions

### React Components

- Use `PascalCase` for component filenames.
- Example: `TaskCard.jsx`, `ProjectList.jsx`.

### JavaScript Files

- Use `camelCase` for utilities, services, and helper files.
- Example: `authService.js`, `formatDate.js`.

### Backend Files

- Use descriptive names that identify their responsibility.
- Examples: `authController.js`, `projectRoutes.js`, `taskService.js`.

### Constants

- Use `UPPER_SNAKE_CASE` for shared constant values.
- Example: `TASK_STATUSES`.

### Database Models

- Use singular PascalCase model names.
- Examples: `User`, `Project`, `Task`, `Activity`.

Follow existing naming conventions if the project already establishes a consistent pattern.

## 7. Dependency Rules

- Never install new npm packages without explicit user approval.
- Never remove or replace existing dependencies without approval.
- Prefer existing dependencies and built-in Node.js or browser APIs.
- Before proposing a new package, explain:
  - Why it is needed.
  - What functionality it provides.
  - Whether an existing dependency can achieve the same result.
- Avoid unnecessary libraries and overlapping dependencies.
- Do not upgrade major package versions without approval.

## 8. Error Handling and Validation

### Backend

- Validate all incoming request data.
- Use appropriate validation middleware.
- Handle asynchronous errors properly.
- Use centralized Express error-handling middleware.
- Return meaningful error messages.
- Use appropriate HTTP status codes.
- Handle MongoDB and Mongoose errors safely.
- Never expose stack traces or sensitive internal information in production responses.

### Frontend

- Handle API failures gracefully.
- Display understandable error messages.
- Provide loading and empty states.
- Prevent accidental duplicate submissions where appropriate.
- Handle expired authentication sessions.
- Do not silently ignore failed API requests.

### General

- Never use empty `catch` blocks.
- Do not hide errors to make a feature appear successful.
- Log useful debugging information during development without exposing secrets.

## 9. Security Rules

- Never hardcode passwords, API keys, JWT secrets, tokens, or other credentials.
- Store sensitive configuration in environment variables.
- Never commit `.env` files.
- Maintain `.env.example` with placeholder values only.
- Never expose backend secrets through frontend environment variables.
- Hash passwords using bcrypt before storing them.
- Never return password hashes in API responses.
- Verify authentication on protected backend routes.
- Enforce authorization on the backend for every protected resource.
- Validate project ownership or membership before allowing project operations.
- Validate task assignment permissions.
- Never trust frontend validation as the only security layer.
- Sanitize user-provided data where appropriate.
- Configure CORS and authentication cookies securely.
- Apply appropriate protection to authentication endpoints.

## 10. Database Rules

- Use MongoDB with Mongoose as defined in `architecture.md`.
- Define schemas with appropriate field types and validation.
- Use references for related documents where appropriate.
- Avoid unnecessary database queries.
- Avoid returning sensitive fields.
- Add indexes when justified by query patterns.
- Check ownership and membership before reading or modifying protected data.
- Do not change existing schemas or relationships without explaining the impact and obtaining approval.
- Do not delete or overwrite existing database records during development without explicit approval.
- Never store plain-text passwords.

## 11. API Rules

- Follow the REST API structure defined in `architecture.md`.
- Use consistent endpoint naming.
- Use appropriate HTTP methods.
- Validate request parameters, body data, and query parameters.
- Return the documented JSON response format.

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

- Use appropriate HTTP status codes.
- Do not expose internal implementation details.
- Do not change existing API contracts without approval.
- Update affected frontend services and dependent components when an approved API change is necessary.

## 12. Frontend and UI Rules

- Use React.js and Tailwind CSS as defined in the architecture.
- Follow the design system in `design.md`.
- Use reusable components.
- Maintain consistent spacing, typography, colors, and visual hierarchy.
- Ensure responsive layouts for mobile, tablet, and desktop.
- Provide visible feedback for user actions.
- Include loading, empty, success, and error states where appropriate.
- Use accessible labels and semantic HTML.
- Avoid unnecessary animations and visual effects.
- Do not introduce another UI framework without approval.
- Do not modify global CSS or shared layout configurations without explaining the impact and obtaining approval.

## 13. Testing Rules

- Test the functionality affected by each change.
- Write tests for important business logic and critical workflows.
- Test API validation and authorization.
- Verify both successful and unsuccessful scenarios.
- Test authentication, project management, and task management workflows.
- Run relevant existing tests after modifications.
- Do not delete tests simply because they fail.
- Investigate and explain test failures.
- Do not claim that a test passed unless it was actually executed successfully.
- Clearly identify tests that were not performed.

## 14. Git and Version Control Rules

- Use GitHub Desktop for normal commit and push operations.
- Do not automatically commit or push changes without user approval.
- Keep commits focused on logically related changes.
- Use meaningful commit messages.
- Never commit secrets, `.env` files, temporary files, or unnecessary generated files.
- Never force-push or rewrite Git history without explicit approval.
- Do not discard uncommitted user changes.
- Inspect the working tree before recommending a commit.
- Ensure the application remains in a working state before considering a development task complete.

## 15. Code0 and AI Development Rules

Code0 is the mandatory AI development extension for this assessment.

AI coding tools must:

- Read all six project context documents before starting development.
- Inspect existing code before suggesting or implementing changes.
- Follow the approved project architecture and development phase.
- Explain significant implementation decisions.
- Avoid implementing features outside the requested scope.
- Ask before making destructive changes.
- Ask before installing dependencies.
- Ask before changing the database architecture or API contracts.
- Ask before introducing major libraries or frameworks.
- Identify assumptions rather than presenting them as facts.
- Explain complex code in understandable language when requested.
- Never claim that code was tested, executed, or verified when it was not.

When using Code0 for assessment-related development activities:

- Record actual Code0 contributions in `docs/CODE0_USAGE.md`.
- Document the task, Code0 suggestion or implementation, independent verification, and final outcome.
- Record only activities that genuinely happened.
- Do not fabricate AI contributions or verification results.

## 16. AI Boundaries and Approval Requirements

AI coding tools must obtain explicit approval before:

- Deleting existing files or directories.
- Replacing major portions of working code.
- Introducing new npm dependencies.
- Removing existing dependencies.
- Changing the approved technology stack.
- Changing database schemas or relationships.
- Changing API contracts.
- Modifying authentication or authorization architecture.
- Changing global styles or shared layouts.
- Performing major refactoring.
- Changing project configuration in a way that affects existing workflows.
- Committing, pushing, or rewriting Git history.

For small, clearly scoped changes that follow the approved architecture, the AI may proceed without repeatedly requesting permission.

If an instruction conflicts with an existing project decision, explain the conflict and ask for clarification.

## 17. Development Workflow

For every development task, follow this workflow:

### Step 1: Understand

- Read the relevant context documents.
- Understand the requested feature or bug fix.
- Identify dependencies and affected files.

### Step 2: Inspect

- Examine the existing implementation.
- Identify reusable components and services.
- Check for existing related functionality.

### Step 3: Plan

- Explain the proposed implementation briefly.
- Identify files that need modification or creation.
- Highlight risks and required approvals.

### Step 4: Implement

- Make only the approved changes.
- Follow existing conventions.
- Avoid unrelated refactoring.
- Preserve existing functionality.

### Step 5: Verify

- Run relevant tests.
- Check affected workflows.
- Verify error handling and validation.
- Inspect the final changes.

### Step 6: Report

Provide a concise summary containing:

1. What was implemented.
2. Which files were created or modified.
3. Dependencies added or changed, if any.
4. Tests and verification performed.
5. Test results.
6. Known issues or limitations.
7. Any remaining manual steps.

### Step 7: Update Project Memory

After verified development work:

- Update `memory.md` with the current project state.
- Record important decisions.
- Record completed tasks and remaining work.
- Record known issues and blockers.
- Identify the next development task.

Do not record unverified work as completed.

## 18. Final Principle

The primary objective is to build a functional, secure, understandable, and maintainable Developer Task Management System using the MERN stack.

The project must remain aligned with the assessment requirements and deadline.

Working functionality, code quality, independent understanding, and honest documentation take priority over unnecessary features, excessive abstraction, or visual complexity.