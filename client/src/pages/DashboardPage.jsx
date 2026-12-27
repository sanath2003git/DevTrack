import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/common/Badge.jsx'
import Icon from '../components/common/Icon.jsx'
import StatusMessage from '../components/common/StatusMessage.jsx'
import { useAuth } from '../hooks/useAuth.js'
import {
  getDashboardStats,
  isRequestCanceled,
} from '../services/dashboardService.js'
import {
  PROJECT_STATUS_META,
  TASK_PRIORITY_META,
  TASK_STATUS_META,
} from '../utils/constants.js'
import { formatDeadline } from '../utils/formatDate.js'

const getFirstName = (name) => {
  if (typeof name !== 'string' || !name.trim()) {
    return null
  }

  return name.trim().split(/\s+/)[0]
}

function DashboardPage() {
  const { user } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDashboard() {
      try {
        const data = await getDashboardStats({ signal: controller.signal })
        setDashboard(data)
        setError(null)
      } catch (fetchError) {
        if (!isRequestCanceled(fetchError)) {
          setError(fetchError.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      controller.abort()
    }
  }, [refreshTick])

  function handleRetry() {
    setIsLoading(true)
    setError(null)
    setRefreshTick((prev) => prev + 1)
  }

  const firstName = getFirstName(user?.name)
  const counts = dashboard?.counts ?? {
    totalProjects: 0,
    archivedProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0,
  }
  const overallProgress = dashboard?.overallProgress ?? 0
  const recentProjects = dashboard?.recentProjects ?? []
  const recentTasks = dashboard?.recentTasks ?? []

  const statCards = [
    {
      label: 'Total projects',
      value: counts.totalProjects,
      note:
        counts.archivedProjects > 0
          ? `Includes ${counts.archivedProjects} archived`
          : 'Personal & shared',
      icon: 'briefcase',
      iconClass: 'border-dt-primary/25 bg-dt-primary/10 text-dt-info',
      to: '/projects',
    },
    {
      label: 'Total tasks',
      value: counts.totalTasks,
      note: 'Across accessible projects',
      icon: 'checkSquare',
      iconClass: 'border-dt-secondary/25 bg-dt-secondary/10 text-dt-status-review',
      to: '/tasks',
    },
    {
      label: 'Completed',
      value: counts.completedTasks,
      note: `${overallProgress}% of all tasks`,
      icon: 'checkCircle',
      iconClass: 'border-dt-success/25 bg-dt-success/10 text-dt-success',
      to: '/tasks',
    },
    {
      label: 'Pending',
      value: counts.pendingTasks,
      note: 'Todo & In Review',
      icon: 'circle',
      iconClass: 'border-dt-border bg-dt-background text-dt-status-todo',
      to: '/tasks',
    },
    {
      label: 'In progress',
      value: counts.inProgressTasks,
      note: 'Currently active',
      icon: 'clock',
      iconClass: 'border-dt-info/25 bg-dt-info/10 text-dt-info',
      to: '/tasks',
    },
    {
      label: 'Overdue',
      value: counts.overdueTasks,
      note: counts.overdueTasks > 0 ? 'Needs attention' : 'On track',
      icon: 'alertCircle',
      iconClass:
        counts.overdueTasks > 0
          ? 'border-dt-error/35 bg-dt-error/10 text-dt-error'
          : 'border-dt-border bg-dt-background text-dt-text-muted',
      to: '/tasks',
    },
  ]

  return (
    <div className="dashboard-page">
      <section className="welcome-panel">
        <div className="welcome-panel__copy">
          <span className="eyebrow">
            <span className="eyebrow__dot" /> YOUR WORKSPACE
          </span>
          <h2>
            {firstName ? (
              <>
                Welcome back, <span>{firstName}.</span>
              </>
            ) : (
              <>
                Make room for <span>good work.</span>
              </>
            )}
          </h2>
          <p>
            Track projects, prioritize upcoming tasks, and monitor real progress across your workspace.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              className="inline-flex items-center gap-2 rounded-lg bg-dt-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
              to="/projects"
            >
              <Icon name="briefcase" size={16} />
              <span>View projects</span>
            </Link>
            <Link
              className="inline-flex items-center gap-2 rounded-lg border border-dt-border bg-dt-background/80 px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
              to="/tasks"
            >
              <Icon name="checkSquare" size={16} />
              <span>View tasks</span>
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="welcome-panel__art">
          <div className="orbit orbit--outer" />
          <div className="orbit orbit--inner" />
          <div className="orbit__center">
            <Icon name="command" size={28} />
          </div>
          <span className="orbit__spark orbit__spark--one">✳</span>
          <span className="orbit__spark orbit__spark--two">✦</span>
        </div>
      </section>

      {error && (
        <StatusMessage
          actionLabel="Retry"
          message={error}
          onAction={handleRetry}
          variant="error"
        />
      )}

      {isLoading ? (
        <div
          className="flex min-h-56 items-center justify-center rounded-xl border border-dt-border bg-dt-surface p-8 text-sm text-dt-text-muted"
          role="status"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-dt-border border-t-dt-primary motion-reduce:animate-none"
            />
            <span>Loading workspace overview...</span>
          </div>
        </div>
      ) : (
        <>
          <section aria-label="Workspace statistics" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-dt-text-main">
                  At a glance
                </h3>
                <p className="mt-0.5 text-xs text-dt-text-muted">
                  Live totals across your accessible projects and tasks
                </p>
              </div>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg border border-dt-border bg-dt-surface px-3 py-1.5 text-xs font-medium text-dt-text-muted transition-colors hover:bg-dt-surface-hover hover:text-dt-text-main"
                onClick={handleRetry}
                type="button"
              >
                <Icon name="rotateCcw" size={13} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {statCards.map(({ label, value, note, icon, iconClass, to }) => (
                <Link
                  className="group flex items-start gap-3.5 rounded-xl border border-dt-border bg-dt-surface p-5 shadow-dt-card transition-colors hover:border-dt-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
                  key={label}
                  to={to}
                >
                  <div
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg border ${iconClass}`}
                  >
                    <Icon name={icon} size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-dt-text-muted">{label}</p>
                    <p className="mt-1 text-2xl font-bold leading-none text-dt-text-main">
                      {value}
                    </p>
                    <p className="mt-2 text-xs text-dt-text-disabled">{note}</p>
                  </div>
                  <Icon
                    name="arrowUpRight"
                    size={15}
                    className="shrink-0 text-dt-text-disabled transition-colors group-hover:text-dt-info"
                  />
                </Link>
              ))}
            </div>
          </section>

          <section
            aria-label="Overall task progress"
            className="rounded-xl border border-dt-border bg-dt-surface p-6"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-dt-text-main">
                  Overall task progress
                </h3>
                <p className="mt-0.5 text-xs text-dt-text-muted">
                  {counts.completedTasks} of {counts.totalTasks}{' '}
                  {counts.totalTasks === 1 ? 'task' : 'tasks'} completed
                </p>
              </div>
              <span className="text-xl font-bold text-dt-text-main">
                {overallProgress}%
              </span>
            </div>

            <div
              aria-label={`Overall task completion: ${overallProgress}%`}
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={overallProgress}
              className="mt-4 h-2 w-full overflow-hidden rounded-full bg-dt-background"
              role="progressbar"
            >
              <div
                className={`h-full rounded-full transition-all ${
                  overallProgress === 100 && counts.totalTasks > 0
                    ? 'bg-dt-success'
                    : 'bg-dt-primary'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, overallProgress))}%` }}
              />
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section
              aria-label="Recent projects"
              className="flex flex-col rounded-xl border border-dt-border bg-dt-surface p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-dt-text-main">
                    Recent projects
                  </h3>
                  <p className="mt-0.5 text-xs text-dt-text-muted">
                    Latest updated projects in your workspace
                  </p>
                </div>
                <Link
                  className="text-xs font-medium text-dt-info hover:text-dt-text-main hover:underline"
                  to="/projects"
                >
                  View all
                </Link>
              </div>

              {recentProjects.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-dt-border bg-dt-background px-5 py-8 text-center">
                  <Icon name="briefcase" size={20} className="mb-2 text-dt-text-muted" />
                  <p className="text-sm font-medium text-dt-text-main">
                    No projects yet
                  </p>
                  <p className="mt-1 text-xs text-dt-text-muted">
                    Create a project to start organizing tasks and deadlines.
                  </p>
                  <Link
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-dt-primary px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-dt-primary-hover"
                    to="/projects"
                  >
                    <Icon name="plus" size={14} />
                    <span>Go to projects</span>
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {recentProjects.map((project) => {
                    const statusMeta =
                      PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META.Active
                    const total = project.taskStats?.total ?? 0
                    const completed = project.taskStats?.completed ?? 0
                    const progress = project.taskStats?.progress ?? 0

                    return (
                      <li key={project.id}>
                        <Link
                          className="block rounded-lg border border-dt-border-subtle bg-dt-background p-4 transition-colors hover:border-dt-primary/50"
                          to={`/projects/${project.id}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-dt-text-main">
                                {project.name}
                              </p>
                              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-dt-text-muted">
                                <Icon name="calendar" size={12} className="shrink-0" />
                                <span>{formatDeadline(project.deadline)}</span>
                              </p>
                            </div>
                            <Badge
                              className={statusMeta.className}
                              icon={statusMeta.icon}
                              label={statusMeta.label}
                            />
                          </div>

                          <div className="mt-3 space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-dt-text-muted">
                              <span>
                                {completed} / {total} {total === 1 ? 'task' : 'tasks'}
                              </span>
                              <span className="font-medium text-dt-text-secondary">
                                {progress}%
                              </span>
                            </div>
                            <div
                              aria-label={`${project.name} completion: ${progress}%`}
                              aria-valuemax={100}
                              aria-valuemin={0}
                              aria-valuenow={progress}
                              className="h-1.5 w-full overflow-hidden rounded-full bg-dt-surface"
                              role="progressbar"
                            >
                              <div
                                className={`h-full rounded-full ${
                                  progress === 100 && total > 0
                                    ? 'bg-dt-success'
                                    : 'bg-dt-primary'
                                }`}
                                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                              />
                            </div>
                          </div>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            <section
              aria-label="Recent tasks"
              className="flex flex-col rounded-xl border border-dt-border bg-dt-surface p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-dt-text-main">
                    Recent tasks
                  </h3>
                  <p className="mt-0.5 text-xs text-dt-text-muted">
                    Latest updated tasks across your projects
                  </p>
                </div>
                <Link
                  className="text-xs font-medium text-dt-info hover:text-dt-text-main hover:underline"
                  to="/tasks"
                >
                  View all
                </Link>
              </div>

              {recentTasks.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-dt-border bg-dt-background px-5 py-8 text-center">
                  <Icon name="checkSquare" size={20} className="mb-2 text-dt-text-muted" />
                  <p className="text-sm font-medium text-dt-text-main">
                    No tasks yet
                  </p>
                  <p className="mt-1 text-xs text-dt-text-muted">
                    Add tasks to your projects to track priorities and due dates.
                  </p>
                  <Link
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-dt-border bg-dt-surface px-3.5 py-2 text-xs font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover"
                    to="/tasks"
                  >
                    <Icon name="checkSquare" size={14} />
                    <span>Go to tasks</span>
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {recentTasks.map((task) => {
                    const statusMeta =
                      TASK_STATUS_META[task.status] || TASK_STATUS_META.Todo
                    const priorityMeta =
                      TASK_PRIORITY_META[task.priority] || TASK_PRIORITY_META.Medium
                    const showOverdue = Boolean(
                      task.isOverdue && task.status !== 'Completed',
                    )
                    const targetPath = task.project?.id
                      ? `/projects/${task.project.id}`
                      : '/tasks'

                    return (
                      <li key={task.id}>
                        <Link
                          className={`block rounded-lg border bg-dt-background p-4 transition-colors hover:border-dt-primary/50 ${
                            showOverdue ? 'border-dt-error/45' : 'border-dt-border-subtle'
                          }`}
                          to={targetPath}
                        >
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

                          <p
                            className={`mt-2 truncate text-sm font-semibold ${
                              task.status === 'Completed'
                                ? 'text-dt-text-secondary line-through'
                                : 'text-dt-text-main'
                            }`}
                          >
                            {task.title}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-dt-text-muted">
                            {task.project?.name && (
                              <span className="inline-flex min-w-0 items-center gap-1">
                                <Icon name="briefcase" size={12} className="shrink-0" />
                                <span className="truncate">{task.project.name}</span>
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1 ${
                                showOverdue ? 'font-medium text-dt-error' : ''
                              }`}
                            >
                              <Icon name="calendar" size={12} className="shrink-0" />
                              <span>
                                {task.dueDate
                                  ? `Due ${formatDeadline(task.dueDate)}`
                                  : 'No due date'}
                              </span>
                            </span>
                          </div>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}

export default DashboardPage
