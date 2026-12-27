export const PROJECT_STATUSES = Object.freeze([
  'Active',
  'On Hold',
  'Completed',
  'Archived',
])

export const EDITABLE_PROJECT_STATUSES = Object.freeze([
  'Active',
  'On Hold',
  'Completed',
])

export const PROJECT_FILTER_OPTIONS = Object.freeze([
  { value: '', label: 'All statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'On Hold', label: 'On Hold' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Archived', label: 'Archived' },
])

export const PROJECT_LIMITS = Object.freeze({
  NAME_MIN: 2,
  NAME_MAX: 100,
  DESCRIPTION_MAX: 1000,
  SEARCH_MAX: 100,
})

export const PROJECT_STATUS_META = Object.freeze({
  Active: Object.freeze({
    label: 'Active',
    icon: 'checkCircle',
    className: 'border-dt-info/35 bg-dt-info/10 text-dt-info',
  }),
  'On Hold': Object.freeze({
    label: 'On Hold',
    icon: 'pauseCircle',
    className: 'border-dt-warning/35 bg-dt-warning/10 text-dt-warning',
  }),
  Completed: Object.freeze({
    label: 'Completed',
    icon: 'checkCircle',
    className: 'border-dt-success/35 bg-dt-success/10 text-dt-success',
  }),
  Archived: Object.freeze({
    label: 'Archived',
    icon: 'archive',
    className: 'border-dt-border bg-dt-background text-dt-text-muted',
  }),
})

export const TASK_STATUSES = Object.freeze([
  'Todo',
  'In Progress',
  'In Review',
  'Completed',
])

export const TASK_PRIORITIES = Object.freeze([
  'Low',
  'Medium',
  'High',
  'Urgent',
])

export const TASK_LIMITS = Object.freeze({
  TITLE_MIN: 2,
  TITLE_MAX: 150,
  DESCRIPTION_MAX: 2000,
  SEARCH_MAX: 100,
})

export const TASK_STATUS_META = Object.freeze({
  Todo: Object.freeze({
    label: 'Todo',
    icon: 'circle',
    className: 'border-dt-status-todo/35 bg-dt-status-todo/10 text-dt-status-todo',
  }),
  'In Progress': Object.freeze({
    label: 'In Progress',
    icon: 'clock',
    className: 'border-dt-status-progress/35 bg-dt-status-progress/10 text-dt-status-progress',
  }),
  'In Review': Object.freeze({
    label: 'In Review',
    icon: 'alertCircle',
    className: 'border-dt-status-review/35 bg-dt-status-review/10 text-dt-status-review',
  }),
  Completed: Object.freeze({
    label: 'Completed',
    icon: 'checkCircle',
    className: 'border-dt-status-completed/35 bg-dt-status-completed/10 text-dt-status-completed',
  }),
})

export const TASK_PRIORITY_META = Object.freeze({
  Low: Object.freeze({
    label: 'Low',
    icon: 'flag',
    className: 'border-dt-priority-low/35 bg-dt-priority-low/10 text-dt-priority-low',
  }),
  Medium: Object.freeze({
    label: 'Medium',
    icon: 'flag',
    className: 'border-dt-priority-medium/35 bg-dt-priority-medium/10 text-dt-priority-medium',
  }),
  High: Object.freeze({
    label: 'High',
    icon: 'flag',
    className: 'border-dt-priority-high/35 bg-dt-priority-high/10 text-dt-priority-high',
  }),
  Urgent: Object.freeze({
    label: 'Urgent',
    icon: 'flag',
    className: 'border-dt-priority-urgent/35 bg-dt-priority-urgent/10 text-dt-priority-urgent',
  }),
})

export const TASK_FILTER_STATUS_OPTIONS = Object.freeze([
  { value: '', label: 'All statuses' },
  { value: 'Todo', label: 'Todo' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'In Review', label: 'In Review' },
  { value: 'Completed', label: 'Completed' },
])

export const TASK_FILTER_PRIORITY_OPTIONS = Object.freeze([
  { value: '', label: 'All priorities' },
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
  { value: 'Urgent', label: 'Urgent' },
])

export const TASK_OVERDUE_OPTIONS = Object.freeze([
  { value: '', label: 'Any due status' },
  { value: 'true', label: 'Overdue only' },
  { value: 'false', label: 'Not overdue' },
])

export const TASK_SORT_OPTIONS = Object.freeze([
  { value: 'createdAt:desc', label: 'Newest created' },
  { value: 'createdAt:asc', label: 'Oldest created' },
  { value: 'dueDate:asc', label: 'Due date (earliest)' },
  { value: 'dueDate:desc', label: 'Due date (latest)' },
  { value: 'updatedAt:desc', label: 'Recently updated' },
  { value: 'updatedAt:asc', label: 'Least recently updated' },
])
