import { Link } from 'react-router-dom'
import { PROJECT_STATUS_META } from '../../utils/constants.js'
import { formatDeadline } from '../../utils/formatDate.js'
import Badge from '../common/Badge.jsx'
import Icon from '../common/Icon.jsx'

function ProjectCard({ project, currentUserId }) {
  const statusMeta =
    PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META.Active
  const isOwner = Boolean(currentUserId && project.owner?.id === currentUserId)
  const isArchived = project.status === 'Archived'
  const totalTasks = project.taskStats?.total ?? 0
  const completedTasks = project.taskStats?.completed ?? 0
  const progress = project.taskStats?.progress ?? 0

  return (
    <article
      className={`group flex h-full flex-col rounded-xl border bg-dt-surface p-5 transition-colors hover:border-dt-primary/50 ${
        isArchived ? 'border-dt-border-subtle opacity-85' : 'border-dt-border'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Link
            className="block truncate text-base font-semibold text-dt-text-main transition-colors group-hover:text-dt-info focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
            to={`/projects/${project.id}`}
          >
            {project.name}
          </Link>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-dt-text-muted">
            <Icon name="users" size={13} className="shrink-0" />
            <span className="truncate">
              {project.owner?.name || 'Unknown owner'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{isOwner ? 'Owner' : 'Member'}</span>
          </p>
        </div>

        <Badge
          className={statusMeta.className}
          icon={statusMeta.icon}
          label={statusMeta.label}
        />
      </div>

      <p className="mt-3 line-clamp-2 min-h-10 text-sm text-dt-text-secondary">
        {project.description || 'No description provided.'}
      </p>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-dt-text-muted">
          <span>
            {completedTasks} / {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'} completed
          </span>
          <span className="font-medium text-dt-text-secondary">{progress}%</span>
        </div>
        <div
          aria-label={`Project completion: ${progress}%`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={progress}
          className="h-1.5 w-full overflow-hidden rounded-full bg-dt-background"
          role="progressbar"
        >
          <div
            className={`h-full rounded-full transition-all ${
              progress === 100 ? 'bg-dt-success' : 'bg-dt-primary'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-dt-border-subtle pt-3 text-xs text-dt-text-muted">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Icon name="calendar" size={14} className="shrink-0" />
          <span className="truncate">{formatDeadline(project.deadline)}</span>
        </span>

        <Link
          aria-label={`View details for ${project.name}`}
          className="inline-flex shrink-0 items-center gap-1 font-medium text-dt-primary transition-colors hover:text-dt-info focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
          to={`/projects/${project.id}`}
        >
          <span>View</span>
          <Icon name="arrowUpRight" size={14} />
        </Link>
      </div>
    </article>
  )
}

export default ProjectCard
