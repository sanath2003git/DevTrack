# Design System

## 1. Brand Identity

**Product Name:** DevTrack

**Product Type:** Developer Task and Project Management System

**Visual Direction:** Modern, minimal, professional developer SaaS interface.

DevTrack should feel like a modern productivity tool designed for individual developers and small development teams.

The interface should combine:

- The simplicity and clarity of Linear.
- The clean developer-focused aesthetic of Vercel.
- The usability of modern project management dashboards.

### Brand Personality

- Professional
- Minimal
- Focused
- Modern
- Reliable
- Developer-friendly

### Design Theme

- Dark mode first.
- Clean layouts with clear visual hierarchy.
- Subtle borders and shadows.
- Blue as the primary accent color.
- Consistent status and priority colors.
- Responsive layouts across devices.

Avoid excessive gradients, glass effects, decorative animations, and unnecessary visual complexity.

---

## 2. Design Principles

### 1. Clarity over Complexity

Information should be easy to understand and locate.

### 2. Consistency

Use predefined design tokens for colors, typography, spacing, borders, and components.

### 3. Developer Productivity

Important information such as task status, priority, deadlines, and project progress should be easy to identify.

### 4. Visual Hierarchy

Use typography, spacing, contrast, and component positioning to distinguish important information.

### 5. Responsive Design

The interface must work properly on desktop, tablet, and mobile devices.

### 6. Feedback

Every user interaction should provide appropriate visual feedback.

Examples:

- Button hover states.
- Loading indicators.
- Form validation messages.
- Success notifications.
- Error messages.
- Confirmation dialogs.

---

## 3. Color Palette

Use CSS variables as the source of truth for the design system.

### Dark Theme

```css
:root {
  /* Brand */
  --color-primary: #3B82F6;
  --color-primary-hover: #2563EB;
  --color-secondary: #6366F1;

  /* Background */
  --color-background: #090D16;
  --color-surface: #111827;
  --color-surface-hover: #1F2937;
  --color-sidebar: #0B1120;

  /* Borders */
  --color-border: #263244;
  --color-border-subtle: #1F2937;

  /* Text */
  --color-text-main: #F9FAFB;
  --color-text-secondary: #D1D5DB;
  --color-text-muted: #9CA3AF;
  --color-text-disabled: #6B7280;

  /* Status */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-error: #EF4444;
  --color-info: #38BDF8;

  /* Task Status */
  --color-status-todo: #9CA3AF;
  --color-status-progress: #3B82F6;
  --color-status-review: #A78BFA;
  --color-status-completed: #10B981;

  /* Task Priority */
  --color-priority-low: #9CA3AF;
  --color-priority-medium: #38BDF8;
  --color-priority-high: #F59E0B;
  --color-priority-urgent: #EF4444;
}
```

### Light Theme

Light mode may be implemented after the dark theme is stable.

```css
.light {
  --color-background: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-surface-hover: #F1F5F9;
  --color-sidebar: #F1F5F9;

  --color-border: #E2E8F0;
  --color-border-subtle: #CBD5E1;

  --color-text-main: #0F172A;
  --color-text-secondary: #334155;
  --color-text-muted: #64748B;
  --color-text-disabled: #94A3B8;
}
```

### Color Usage Guidelines

- Primary blue is used for important actions and active navigation.
- Secondary indigo is used sparingly for supporting visual elements.
- Green represents successful or completed states.
- Yellow or amber represents warnings and high-priority items.
- Red represents errors, overdue items, and urgent priorities.
- Gray represents neutral or inactive elements.

Do not use colors as the only way to communicate status. Include readable text labels or icons.

---

## 4. Typography

### Font Families

**Primary Font:**

`Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`

**Monospace Font:**

`"JetBrains Mono", "Fira Code", monospace`

Use the system fallback fonts if external font loading is unavailable.

### Typography Scale

| Element | Size | Weight | Line Height |
|---|---:|---|---:|
| Page Title | 32px | 700 | 1.2 |
| Section Title | 24px | 600 | 1.3 |
| Card Title | 18px | 600 | 1.4 |
| Subheading | 16px | 600 | 1.5 |
| Body | 14px | 400 | 1.5 |
| Small Text | 12px | 400 | 1.4 |
| Button Text | 14px | 500 | 1.4 |

### Typography Guidelines

- Use clear and readable typography.
- Avoid using too many font weights.
- Page titles should be visually prominent.
- Secondary information should use muted text.
- Maintain readable line lengths.
- Use monospace fonts only where appropriate.

---

## 5. Spacing System

Use a consistent 4px spacing baseline.

| Token | Value | Usage |
|---|---:|---|
| space-1 | 4px | Small gaps |
| space-2 | 8px | Tight spacing |
| space-3 | 12px | Component spacing |
| space-4 | 16px | Standard spacing |
| space-6 | 24px | Card padding |
| space-8 | 32px | Section spacing |
| space-12 | 48px | Large spacing |
| space-16 | 64px | Page-level spacing |

### Tailwind Guidelines

Prefer:

- `p-1`
- `p-2`
- `p-3`
- `p-4`
- `p-6`
- `p-8`
- `gap-2`
- `gap-4`
- `gap-6`
- `space-y-4`

Avoid arbitrary spacing values unless a genuine layout requirement exists.

---

## 6. Border Radius

| Component | Radius | Tailwind |
|---|---:|---|
| Small Controls | 6px | `rounded-md` |
| Buttons | 8px | `rounded-lg` |
| Inputs | 8px | `rounded-lg` |
| Cards | 12px | `rounded-xl` |
| Modals | 12px | `rounded-xl` |
| Badges | Fully Rounded | `rounded-full` |

Use consistent border radius values across similar components.

---

## 7. Shadows and Borders

### Shadows

```css
:root {
  --shadow-card: 0 4px 12px rgba(0, 0, 0, 0.15);
  --shadow-dropdown: 0 8px 24px rgba(0, 0, 0, 0.25);
  --shadow-modal: 0 20px 40px rgba(0, 0, 0, 0.35);
}
```

### Guidelines

- Use subtle shadows.
- Prefer borders over heavy shadows for cards.
- Use stronger shadows for dropdowns and modals.
- Avoid excessive glowing effects.
- Keep borders consistent with the selected theme.

---

## 8. Layout System

### Main Application Layout

The authenticated application should use a sidebar and main content area.

```text
+------------------------------------------------------+
|                    Top Navigation                    |
+----------------+-------------------------------------+
|                |                                     |
|                |                                     |
|    Sidebar     |           Main Content              |
|                |                                     |
|                |                                     |
|                |                                     |
|                |                                     |
+----------------+-------------------------------------+
```

### Sidebar

- Fixed or sticky on desktop.
- Width: approximately 240px.
- Contains application logo and primary navigation.
- Highlights the active navigation item.
- Collapses into a mobile navigation pattern on smaller screens.

### Top Navigation

- Height: approximately 64px.
- Contains page context, user profile, and relevant actions.
- Uses a subtle bottom border.
- Remains visually consistent across authenticated pages.

### Main Content

- Flexible width.
- Consistent horizontal padding.
- Maximum content width where appropriate.
- Responsive grid layouts.
- Clear page headings and section spacing.

### Layout Guidelines

- Avoid horizontal overflow.
- Keep important actions easy to access.
- Maintain consistent content alignment.
- Use a mobile-friendly navigation pattern.

---

## 9. Component Design Rules

### Buttons

**Primary Button**

- Background: `--color-primary`
- Text: White
- Hover: `--color-primary-hover`
- Used for primary actions such as Create Project and Create Task.

**Secondary Button**

- Background: `--color-surface`
- Border: `--color-border`
- Text: `--color-text-main`
- Used for secondary actions.

**Destructive Button**

- Background: `--color-error`
- Text: White
- Used for deletion and destructive operations.

**Button Guidelines**

- Use consistent heights and padding.
- Include hover and focus states.
- Disable buttons during relevant loading operations.
- Show clear labels.
- Avoid multiple competing primary buttons in the same section.

### Form Inputs

- Background: `--color-surface`
- Border: `--color-border`
- Text: `--color-text-main`
- Placeholder: `--color-text-muted`
- Focus ring: `--color-primary`
- Error border: `--color-error`

Every form field should have:

- A visible label.
- Appropriate input type.
- Validation feedback.
- Clear error messages.
- Keyboard accessibility.

### Cards

- Background: `--color-surface`
- Border: `1px solid var(--color-border)`
- Radius: `rounded-xl`
- Padding: `24px`
- Shadow: Subtle or none.

Cards should display related information in clearly separated sections.

### Badges

Use badges for:

- Task status.
- Task priority.
- Project status.
- Small contextual labels.

Badges must use consistent padding, text size, and color mapping.

### Modals

Use modals for:

- Create project.
- Edit project.
- Create task.
- Edit task.
- Delete confirmation.

Modals should:

- Have clear headings.
- Include appropriate action buttons.
- Close through an accessible control.
- Prevent accidental destructive actions.
- Work on smaller screens.

### Tables and Lists

- Maintain readable row spacing.
- Use subtle separators.
- Highlight interactive rows appropriately.
- Keep important information visible.
- Support responsive layouts.

---

## 10. DevTrack-Specific UI Components

The following components define the application's main visual language.

### Dashboard Statistics Cards

Display:

- Total Projects.
- Total Tasks.
- Completed Tasks.
- In Progress Tasks.
- Overdue Tasks.

Each card should contain:

- A clear label.
- A prominent numerical value.
- A relevant icon.
- Optional supporting information.

### Project Cards

Display:

- Project name.
- Short description.
- Project status.
- Deadline.
- Task progress.
- Number of tasks.
- Relevant project actions.

### Task Cards

Display:

- Task title.
- Project name.
- Task status.
- Priority.
- Due date.
- Assigned user, when applicable.

### Task Status Indicators

| Status | Token |
|---|---|
| Todo | `--color-status-todo` |
| In Progress | `--color-status-progress` |
| In Review | `--color-status-review` |
| Completed | `--color-status-completed` |

### Task Priority Indicators

| Priority | Token |
|---|---|
| Low | `--color-priority-low` |
| Medium | `--color-priority-medium` |
| High | `--color-priority-high` |
| Urgent | `--color-priority-urgent` |

### Kanban Board

If implemented:

- Use four columns corresponding to task statuses.
- Keep column headings visually distinct.
- Display task cards consistently.
- Show empty states for columns without tasks.
- Ensure horizontal scrolling works on mobile.
- Drag-and-drop is optional and must not delay core task management.

---

## 11. Page-Level Design Guidelines

### Login Page

- Simple and focused layout.
- DevTrack branding.
- Email and password fields.
- Primary login action.
- Link to registration.
- Clear validation and authentication errors.

### Registration Page

- Consistent layout with login.
- Name, email, and password fields.
- Password requirements where appropriate.
- Clear registration feedback.

### Dashboard

- Welcome heading.
- Statistics cards.
- Recent projects.
- Recent tasks.
- Progress indicators.
- Recent activity if implemented.

### Projects Page

- Page heading.
- Create project action.
- Search and filtering controls.
- Responsive project card layout.
- Empty state when no projects exist.

### Project Details Page

- Project title and description.
- Project status and deadline.
- Project progress.
- Task list.
- Member information if collaboration is implemented.

### Tasks Page

- Task listing.
- Search and filtering.
- Status indicators.
- Priority indicators.
- Due dates.
- Create task action.

### User Profile

- User information.
- Account details.
- Logout action.
- Additional profile editing only if implemented.

---

## 12. Responsive Design

Use a mobile-first approach.

### Breakpoints

| Breakpoint | Width | Target |
|---|---:|---|
| Default | Below 640px | Mobile |
| sm | 640px | Large mobile |
| md | 768px | Tablet |
| lg | 1024px | Small desktop |
| xl | 1280px | Desktop |

### Mobile Guidelines

- Collapse desktop sidebar navigation.
- Use full-width content where appropriate.
- Stack dashboard cards vertically or in a compact grid.
- Ensure forms fit the viewport.
- Avoid fixed-width layouts.
- Make buttons easy to tap.
- Allow Kanban boards and wide tables to scroll horizontally when necessary.

### Tablet Guidelines

- Use compact navigation.
- Adjust grid columns.
- Maintain readable card sizes.
- Avoid excessive whitespace.

### Desktop Guidelines

- Use the full sidebar layout.
- Display dashboard cards in a responsive grid.
- Use available screen space effectively.
- Maintain consistent content width and alignment.

---

## 13. Accessibility

- Maintain at least 4.5:1 contrast for normal body text wherever practical.
- Use semantic HTML elements.
- Include visible labels for form fields.
- Provide accessible names for icon-only buttons.
- Ensure keyboard navigation works.
- Provide visible focus indicators.
- Do not rely only on color to communicate status.
- Use appropriate ARIA attributes when necessary.
- Respect reduced-motion preferences.

---

## 14. Animations and Interactions

### Standard Transitions

```css
:root {
  --transition-fast: 150ms ease-in-out;
  --transition-normal: 200ms ease-in-out;
}
```

### Allowed Interactions

- Button hover transitions.
- Subtle card hover effects.
- Sidebar transitions.
- Modal fade or scale transitions.
- Dropdown transitions.
- Loading indicators.
- Small status feedback animations.

### Animation Guidelines

- Keep animations subtle.
- Avoid distracting movement.
- Do not delay important interactions.
- Respect `prefers-reduced-motion`.
- Avoid unnecessary animation libraries.

---

## 15. Dark Mode

Dark mode is the default theme.

### Guidelines

- Use the dark theme tokens consistently.
- Maintain readable text contrast.
- Avoid pure black backgrounds for large surfaces.
- Use subtle surface differentiation.
- Keep borders visible without making them distracting.

Light mode is optional and should only be implemented after the dark theme is stable.

---

## 16. Do and Don't Rules

### DO

- Use predefined CSS variables.
- Use consistent Tailwind utility classes.
- Reuse existing components.
- Maintain spacing and typography consistency.
- Provide clear interaction feedback.
- Design for mobile and desktop.
- Keep interfaces simple and readable.

### DON'T

- Use arbitrary colors throughout components.
- Introduce random spacing values.
- Mix unrelated button styles.
- Use too many accent colors.
- Add unnecessary gradients and shadows.
- Use inconsistent typography.
- Build unnecessarily complicated layouts.
- Introduce a new UI library without approval.

Example:

**Preferred:**

```jsx
<button className="bg-primary hover:bg-primary-hover rounded-lg px-4 py-2">
  Create Project
</button>
```

**Avoid:**

```jsx
<button style={{ backgroundColor: "#314121", margin: "17px" }}>
  Create Project
</button>
```

---

## 17. Design System Implementation Rules

- Treat this document as the source of truth for UI styling.
- Define shared design tokens in the global stylesheet.
- Configure Tailwind to use the approved design tokens where appropriate.
- Reuse common buttons, inputs, cards, badges, and modal components.
- Do not duplicate styling definitions across multiple components.
- Do not introduce arbitrary design choices without a clear reason.
- Update this document if an approved design decision changes.

## 18. Final Design Principle

DevTrack should look and feel like a polished developer productivity application.

The interface must prioritize:

1. Clarity.
2. Consistency.
3. Usability.
4. Responsiveness.
5. Accessibility.
6. Maintainability.

A clean, functional interface is more important than unnecessary visual effects or decorative complexity.