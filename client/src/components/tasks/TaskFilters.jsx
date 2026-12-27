import {
  TASK_FILTER_PRIORITY_OPTIONS,
  TASK_FILTER_STATUS_OPTIONS,
  TASK_LIMITS,
  TASK_OVERDUE_OPTIONS,
  TASK_SORT_OPTIONS,
} from '../../utils/constants.js'
import Icon from '../common/Icon.jsx'

function TaskFilters({
  searchInput,
  status,
  priority,
  overdue,
  sortValue,
  projectId = '',
  projects = null,
  showProjectFilter = false,
  hasActiveFilters = false,
  idPrefix = 'tasks',
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onOverdueChange,
  onSortChange,
  onProjectChange,
  onClearFilters,
}) {
  return (
    <div className="space-y-3 rounded-xl border border-dt-border bg-dt-surface p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Icon
            name="search"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-dt-text-muted"
          />
          <label className="sr-only" htmlFor={`${idPrefix}-search`}>
            Search tasks by title
          </label>
          <input
            className="w-full rounded-lg border border-dt-border bg-dt-background py-2 pr-3 pl-9 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary"
            id={`${idPrefix}-search`}
            maxLength={TASK_LIMITS.SEARCH_MAX}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search tasks by title..."
            type="search"
            value={searchInput}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
          {showProjectFilter && Array.isArray(projects) && (
            <div className="lg:w-44">
              <label className="sr-only" htmlFor={`${idPrefix}-project-filter`}>
                Filter tasks by project
              </label>
              <select
                className="w-full rounded-lg border border-dt-border bg-dt-background px-3 py-2 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary"
                id={`${idPrefix}-project-filter`}
                onChange={(event) => onProjectChange(event.target.value)}
                value={projectId}
              >
                <option value="">All projects</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                    {project.status === 'Archived' ? ' (Archived)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="lg:w-36">
            <label className="sr-only" htmlFor={`${idPrefix}-status-filter`}>
              Filter tasks by status
            </label>
            <select
              className="w-full rounded-lg border border-dt-border bg-dt-background px-3 py-2 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary"
              id={`${idPrefix}-status-filter`}
              onChange={(event) => onStatusChange(event.target.value)}
              value={status}
            >
              {TASK_FILTER_STATUS_OPTIONS.map((option) => (
                <option key={option.value || 'all'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:w-36">
            <label className="sr-only" htmlFor={`${idPrefix}-priority-filter`}>
              Filter tasks by priority
            </label>
            <select
              className="w-full rounded-lg border border-dt-border bg-dt-background px-3 py-2 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary"
              id={`${idPrefix}-priority-filter`}
              onChange={(event) => onPriorityChange(event.target.value)}
              value={priority}
            >
              {TASK_FILTER_PRIORITY_OPTIONS.map((option) => (
                <option key={option.value || 'all'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:w-36">
            <label className="sr-only" htmlFor={`${idPrefix}-overdue-filter`}>
              Filter tasks by due status
            </label>
            <select
              className="w-full rounded-lg border border-dt-border bg-dt-background px-3 py-2 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary"
              id={`${idPrefix}-overdue-filter`}
              onChange={(event) => onOverdueChange(event.target.value)}
              value={overdue}
            >
              {TASK_OVERDUE_OPTIONS.map((option) => (
                <option key={option.value || 'any'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:w-44">
            <label className="sr-only" htmlFor={`${idPrefix}-sort`}>
              Sort tasks
            </label>
            <select
              className="w-full rounded-lg border border-dt-border bg-dt-background px-3 py-2 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary"
              id={`${idPrefix}-sort`}
              onChange={(event) => onSortChange(event.target.value)}
              value={sortValue}
            >
              {TASK_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            className="text-xs font-medium text-dt-info transition-colors hover:text-dt-text-main hover:underline"
            onClick={onClearFilters}
            type="button"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}

export default TaskFilters
