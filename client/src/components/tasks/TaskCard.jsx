import { Link } from 'react-router-dom'
import {
  TASK_PRIORITY_META,
  TASK_STATUS_META,
  TASK_STATUSES,
} from '../../utils/constants.js'
import { formatDeadline } from '../../utils/formatDate.js'
import Badge from '../common/Badge.jsx'
import Icon from '../common/Icon.jsx'

function TaskCard({
  task,
  showProjectLink = true,
  isReadOnly = false,
  canDelete = false,
  isUpdatingStatus = false,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  const statusMeta = TASK_STATUS_META[task.status] || TASK_STATUS_META.Todo
  const priorityMeta = TASK_PRIORITY_META[task.priority] || TASK_PRIORITY_META.Medium
  const showOverdue = Boolean(task.isOverdue && task.status !== 'Completed')
  const isCompleted = task.status === 'Completed'

  return (
    <article
      className={`flex flex-col gap-3 rounded-xl border bg-dt-surface p-4 transition-colors sm:p-5 ${
        showOverdue
          ? 'border-dt-error/45'
          : isCompleted
            ? 'border-dt-border-subtle opacity-90'
            : 'border-dt-border hover:border-dt-primary/40'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              className={statusMeta.className}
              icon={statusMeta.icon}
              label={statusMeta.label}
            />
            <Badge
              className={priorityMeta.className}
              icon={priorityMeta.icon}
              label={priorityMeta.label}
            />
            {showOverdue && (
              <Badge
                className="border-dt-error/45 bg-dt-error/10 text-dt-error"
                icon="alertCircle"
                label="Overdue"
              />
            )}
          </div>

          <h4
            className={`break-words text-base font-semibold ${
              isCompleted ? 'text-dt-text-secondary line-through' : 'text-dt-text-main'
            }`}
          >
            {task.title}
          </h4>

          {task.description && (
            <p className="line-clamp-2 whitespace-pre-line text-sm text-dt-text-secondary">
              {task.description}
            </p>
          )}
        </div>

        {!isReadOnly && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor={`task-status-${task.id}`}>
              Change status for {task.title}
            </label>
            <select
              className="rounded-lg border border-dt-border bg-dt-background px-2.5 py-1.5 text-xs font-medium text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isUpdatingStatus}
              id={`task-status-${task.id}`}
              onChange={(event) => onStatusChange(task, event.target.value)}
              value={task.status}
            >
              {TASK_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <button
              aria-label={`Edit task ${task.title}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-dt-border bg-dt-background text-dt-text-muted transition-colors hover:bg-dt-surface-hover hover:text-dt-text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
              onClick={() => onEdit(task)}
              title="Edit task"
              type="button"
            >
              <Icon name="edit" size={14} />
            </button>

            {canDelete && (
              <button
                aria-label={`Delete task ${task.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-dt-error/35 bg-dt-error/10 text-dt-error transition-colors hover:bg-dt-error/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-error"
                onClick={() => onDelete(task)}
                title="Delete task"
                type="button"
              >
                <Icon name="trash" size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-dt-border-subtle pt-3 text-xs text-dt-text-muted">
        {showProjectLink && task.project?.id && (
          <Link
            className="inline-flex min-w-0 items-center gap-1.5 font-medium text-dt-info transition-colors hover:text-dt-text-main hover:underline"
            to={`/projects/${task.project.id}`}
          >
            <Icon name="briefcase" size={13} className="shrink-0" />
            <span className="truncate">{task.project.name}</span>
          </Link>
        )}

        <span
          className={`inline-flex items-center gap-1.5 ${
            showOverdue ? 'font-medium text-dt-error' : ''
          }`}
        >
          <Icon name="calendar" size={13} className="shrink-0" />
          <span>{task.dueDate ? `Due ${formatDeadline(task.dueDate)}` : 'No due date'}</span>
        </span>

        {task.createdBy?.name && (
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Icon name="users" size={13} className="shrink-0" />
            <span className="truncate">Created by {task.createdBy.name}</span>
          </span>
        )}
      </div>
    </article>
  )
}

export default TaskCard
