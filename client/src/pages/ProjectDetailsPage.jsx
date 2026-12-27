import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/common/Badge.jsx'
import ConfirmDialog from '../components/common/ConfirmDialog.jsx'
import Icon from '../components/common/Icon.jsx'
import StatusMessage from '../components/common/StatusMessage.jsx'
import ProjectFormModal from '../components/projects/ProjectFormModal.jsx'
import TaskCard from '../components/tasks/TaskCard.jsx'
import TaskFilters from '../components/tasks/TaskFilters.jsx'
import TaskFormModal from '../components/tasks/TaskFormModal.jsx'
import { useAuth } from '../hooks/useAuth.js'
import {
  archiveProject,
  getProjectById,
  isRequestCanceled,
  restoreProject,
  updateProject,
} from '../services/projectService.js'
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService.js'
import { PROJECT_STATUS_META } from '../utils/constants.js'
import { formatDate, formatDeadline } from '../utils/formatDate.js'

const SEARCH_DEBOUNCE_MS = 250
const DEFAULT_TASK_SORT = 'createdAt:desc'

function ProjectDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()

  const [project, setProject] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)
  const [isArchiving, setIsArchiving] = useState(false)
  const [archiveError, setArchiveError] = useState(null)
  const [isRestoring, setIsRestoring] = useState(false)

  const [tasks, setTasks] = useState([])
  const [isLoadingTasks, setIsLoadingTasks] = useState(true)
  const [tasksError, setTasksError] = useState(null)
  const [taskRefreshTick, setTaskRefreshTick] = useState(0)
  const [taskSearchInput, setTaskSearchInput] = useState('')
  const [debouncedTaskSearch, setDebouncedTaskSearch] = useState('')
  const [taskStatusFilter, setTaskStatusFilter] = useState('')
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('')
  const [taskOverdueFilter, setTaskOverdueFilter] = useState('')
  const [taskSortValue, setTaskSortValue] = useState(DEFAULT_TASK_SORT)

  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [deletingTask, setDeletingTask] = useState(null)
  const [isDeletingTask, setIsDeletingTask] = useState(false)
  const [deleteTaskError, setDeleteTaskError] = useState(null)
  const [updatingStatusIds, setUpdatingStatusIds] = useState(() => new Set())

  useEffect(() => {
    const controller = new AbortController()

    async function loadProject() {
      try {
        const fetchedProject = await getProjectById(id, {
          signal: controller.signal,
        })
        setProject(fetchedProject)
        setLoadError(null)
      } catch (fetchError) {
        if (!isRequestCanceled(fetchError)) {
          setProject(null)
          setLoadError({
            status: fetchError.status,
            message: fetchError.message,
          })
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadProject()

    return () => {
      controller.abort()
    }
  }, [id, refreshTick])

  useEffect(() => {
    const trimmed = taskSearchInput.trim()

    if (trimmed === debouncedTaskSearch) {
      return undefined
    }

    const timerId = window.setTimeout(() => {
      setIsLoadingTasks(true)
      setTasksError(null)
      setDebouncedTaskSearch(trimmed)
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [taskSearchInput, debouncedTaskSearch])

  const loadedProjectId = project && project.id === id ? id : null

  useEffect(() => {
    if (!loadedProjectId) {
      return undefined
    }

    const controller = new AbortController()
    const [sortBy, sortOrder] = taskSortValue.split(':')

    async function loadProjectTasks() {
      try {
        const fetchedTasks = await getTasks(
          {
            project: loadedProjectId,
            status: taskStatusFilter,
            priority: taskPriorityFilter,
            overdue: taskOverdueFilter,
            search: debouncedTaskSearch,
            sortBy,
            sortOrder,
          },
          { signal: controller.signal },
        )
        setTasks(fetchedTasks)
        setTasksError(null)
      } catch (fetchError) {
        if (!isRequestCanceled(fetchError)) {
          setTasksError(fetchError.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingTasks(false)
        }
      }
    }

    loadProjectTasks()

    return () => {
      controller.abort()
    }
  }, [
    loadedProjectId,
    taskStatusFilter,
    taskPriorityFilter,
    taskOverdueFilter,
    debouncedTaskSearch,
    taskSortValue,
    taskRefreshTick,
  ])

  const handleCloseEdit = useCallback(() => {
    setIsEditOpen(false)
  }, [])

  const handleCloseArchive = useCallback(() => {
    setIsArchiveOpen(false)
    setArchiveError(null)
  }, [])

  const handleCloseCreateTask = useCallback(() => {
    setIsCreateTaskOpen(false)
  }, [])

  const handleCloseEditTask = useCallback(() => {
    setEditingTask(null)
  }, [])

  const handleCloseDeleteTask = useCallback(() => {
    setDeletingTask(null)
    setDeleteTaskError(null)
  }, [])

  function handleRetry() {
    setIsLoading(true)
    setLoadError(null)
    setRefreshTick((prev) => prev + 1)
  }

  function handleRetryTasks() {
    setIsLoadingTasks(true)
    setTasksError(null)
    setTaskRefreshTick((prev) => prev + 1)
  }

  function handleClearTaskFilters() {
    setIsLoadingTasks(true)
    setTasksError(null)
    setTaskSearchInput('')
    setDebouncedTaskSearch('')
    setTaskStatusFilter('')
    setTaskPriorityFilter('')
    setTaskOverdueFilter('')
    setTaskSortValue(DEFAULT_TASK_SORT)
  }

  async function refreshProjectStats() {
    try {
      const updatedProject = await getProjectById(id)
      setProject(updatedProject)
    } catch {
      // Task refresh already succeeded; keep current project data if stats refresh fails.
    }
  }

  async function handleUpdateProject(payload) {
    const result = await updateProject(project.id, payload)
    setProject(result.project)
    setIsEditOpen(false)
    setActionError(null)
    setSuccessMessage(result.message)
  }

  async function handleConfirmArchive() {
    if (isArchiving || !project) {
      return
    }

    setIsArchiving(true)
    setArchiveError(null)
    setActionError(null)

    try {
      const result = await archiveProject(project.id)
      setProject(result.project)
      setIsArchiveOpen(false)
      setSuccessMessage(result.message)
    } catch (error) {
      setArchiveError(error.message)
    } finally {
      setIsArchiving(false)
    }
  }

  async function handleRestoreProject() {
    if (isRestoring || !project) {
      return
    }

    setIsRestoring(true)
    setActionError(null)
    setSuccessMessage(null)

    try {
      const result = await restoreProject(project.id)
      setProject(result.project)
      setSuccessMessage(result.message)
    } catch (error) {
      setActionError(error.message)
    } finally {
      setIsRestoring(false)
    }
  }

  async function handleCreateTask(payload) {
    const result = await createTask(payload)
    setIsCreateTaskOpen(false)
    setActionError(null)
    setSuccessMessage(result.message)
    setIsLoadingTasks(true)
    setTaskRefreshTick((prev) => prev + 1)
    await refreshProjectStats()
  }

  async function handleUpdateTask(payload) {
    const result = await updateTask(editingTask.id, payload)
    setEditingTask(null)
    setActionError(null)
    setSuccessMessage(result.message)
    setIsLoadingTasks(true)
    setTaskRefreshTick((prev) => prev + 1)
    await refreshProjectStats()
  }

  async function handleTaskStatusChange(task, nextStatus) {
    if (nextStatus === task.status || updatingStatusIds.has(task.id)) {
      return
    }

    setActionError(null)
    setSuccessMessage(null)
    setUpdatingStatusIds((prev) => {
      const next = new Set(prev)
      next.add(task.id)
      return next
    })

    try {
      const result = await updateTaskStatus(task.id, nextStatus)
      setSuccessMessage(result.message)
      setIsLoadingTasks(true)
      setTaskRefreshTick((prev) => prev + 1)
      await refreshProjectStats()
    } catch (statusError) {
      setActionError(statusError.message)
    } finally {
      setUpdatingStatusIds((prev) => {
        const next = new Set(prev)
        next.delete(task.id)
        return next
      })
    }
  }

  async function handleConfirmDeleteTask() {
    if (isDeletingTask || !deletingTask) {
      return
    }

    setIsDeletingTask(true)
    setDeleteTaskError(null)
    setActionError(null)

    try {
      const result = await deleteTask(deletingTask.id)
      setDeletingTask(null)
      setSuccessMessage(result.message)
      setIsLoadingTasks(true)
      setTaskRefreshTick((prev) => prev + 1)
      await refreshProjectStats()
    } catch (error) {
      setDeleteTaskError(error.message)
    } finally {
      setIsDeletingTask(false)
    }
  }

  const backLink = (
    <Link
      className="inline-flex items-center gap-1.5 text-sm font-medium text-dt-text-muted transition-colors hover:text-dt-text-main"
      to="/projects"
    >
      <Icon name="arrowLeft" size={16} />
      <span>Back to projects</span>
    </Link>
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <div
          className="flex min-h-64 items-center justify-center rounded-xl border border-dt-border bg-dt-surface p-8 text-sm text-dt-text-muted"
          role="status"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-dt-border border-t-dt-primary motion-reduce:animate-none"
            />
            <span>Loading project details...</span>
          </div>
        </div>
      </div>
    )
  }

  if (loadError || !project) {
    const isMissingOrInvalid = loadError?.status === 404 || loadError?.status === 400
    const isForbidden = loadError?.status === 403

    return (
      <div className="space-y-6">
        {backLink}
        <section className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dt-border bg-dt-surface px-6 py-12 text-center">
          <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl border border-dt-error/35 bg-dt-error/10 text-dt-error">
            <Icon name="alertCircle" size={22} />
          </div>
          <h2 className="text-lg font-semibold text-dt-text-main">
            {isForbidden
              ? 'Access denied'
              : isMissingOrInvalid
                ? 'Project not found'
                : 'Unable to load project'}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-dt-text-muted">
            {loadError?.message || 'This project could not be found.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {!isForbidden && !isMissingOrInvalid && (
              <button
                className="rounded-lg bg-dt-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover"
                onClick={handleRetry}
                type="button"
              >
                Retry
              </button>
            )}
            <Link
              className="rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover"
              to="/projects"
            >
              Return to projects
            </Link>
          </div>
        </section>
      </div>
    )
  }

  const isOwner = Boolean(user?.id && project.owner?.id === user.id)
  const isArchived = project.status === 'Archived'
  const statusMeta =
    PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META.Active
  const totalTasks = project.taskStats?.total ?? 0
  const completedTasks = project.taskStats?.completed ?? 0
  const progress = project.taskStats?.progress ?? 0

  return (
    <div className="space-y-6">
      {backLink}

      {successMessage && (
        <StatusMessage
          message={successMessage}
          onDismiss={() => setSuccessMessage(null)}
          variant="success"
        />
      )}

      {actionError && (
        <StatusMessage
          message={actionError}
          onDismiss={() => setActionError(null)}
          variant="error"
        />
      )}

      <section className="rounded-xl border border-dt-border bg-dt-surface p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge
                className={statusMeta.className}
                icon={statusMeta.icon}
                label={statusMeta.label}
              />
              <span className="rounded-full border border-dt-border-subtle bg-dt-background px-2.5 py-0.5 text-xs text-dt-text-muted">
                {isOwner ? 'Owner' : 'Member · Read-only'}
              </span>
            </div>

            <h2 className="break-words text-2xl font-bold tracking-tight text-dt-text-main">
              {project.name}
            </h2>

            <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-dt-text-secondary">
              {project.description || 'No description provided for this project.'}
            </p>
          </div>

          {isOwner && (
            <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
                onClick={() => {
                  setActionError(null)
                  setIsEditOpen(true)
                }}
                type="button"
              >
                <Icon name="edit" size={16} />
                <span>Edit</span>
              </button>

              {isArchived ? (
                <button
                  className="inline-flex items-center gap-2 rounded-lg bg-dt-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isRestoring}
                  onClick={handleRestoreProject}
                  type="button"
                >
                  <Icon name="rotateCcw" size={16} />
                  <span>{isRestoring ? 'Restoring...' : 'Restore'}</span>
                </button>
              ) : (
                <button
                  className="inline-flex items-center gap-2 rounded-lg border border-dt-warning/40 bg-dt-warning/10 px-4 py-2 text-sm font-medium text-dt-warning transition-colors hover:bg-dt-warning/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-warning"
                  onClick={() => {
                    setArchiveError(null)
                    setIsArchiveOpen(true)
                  }}
                  type="button"
                >
                  <Icon name="archive" size={16} />
                  <span>Archive</span>
                </button>
              )}
            </div>
          )}
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-dt-border-subtle pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-dt-border-subtle bg-dt-background p-4">
            <dt className="text-xs font-medium text-dt-text-muted">Owner</dt>
            <dd className="mt-1 truncate text-sm font-medium text-dt-text-main">
              {project.owner?.name || 'Unknown owner'}
            </dd>
            <dd className="truncate text-xs text-dt-text-muted">
              {project.owner?.email || '—'}
            </dd>
          </div>

          <div className="rounded-lg border border-dt-border-subtle bg-dt-background p-4">
            <dt className="text-xs font-medium text-dt-text-muted">Deadline</dt>
            <dd className="mt-1 text-sm font-medium text-dt-text-main">
              {formatDeadline(project.deadline)}
            </dd>
          </div>

          <div className="rounded-lg border border-dt-border-subtle bg-dt-background p-4">
            <dt className="text-xs font-medium text-dt-text-muted">Created</dt>
            <dd className="mt-1 text-sm font-medium text-dt-text-main">
              {formatDate(project.createdAt)}
            </dd>
          </div>

          <div className="rounded-lg border border-dt-border-subtle bg-dt-background p-4">
            <dt className="text-xs font-medium text-dt-text-muted">Last updated</dt>
            <dd className="mt-1 text-sm font-medium text-dt-text-main">
              {formatDate(project.updatedAt)}
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-label="Task progress"
        className="rounded-xl border border-dt-border bg-dt-surface p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-dt-text-main">
              Task progress
            </h3>
            <p className="mt-0.5 text-xs text-dt-text-muted">
              {completedTasks} of {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'} completed
            </p>
          </div>
          <span className="text-lg font-semibold text-dt-text-main">{progress}%</span>
        </div>

        <div
          aria-label={`Project completion: ${progress}%`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={progress}
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-dt-background"
          role="progressbar"
        >
          <div
            className={`h-full rounded-full transition-all ${
              progress === 100 ? 'bg-dt-success' : 'bg-dt-primary'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </section>

      <section aria-label="Project tasks" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-dt-text-main">Tasks</h3>
            <p className="mt-0.5 text-xs text-dt-text-muted">
              {totalTasks === 0
                ? 'No tasks added to this project yet.'
                : `${totalTasks} ${totalTasks === 1 ? 'task' : 'tasks'} in this project`}
            </p>
          </div>

          {!isArchived && (
            <button
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-dt-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
              onClick={() => {
                setActionError(null)
                setIsCreateTaskOpen(true)
              }}
              type="button"
            >
              <Icon name="plus" size={16} />
              <span>New task</span>
            </button>
          )}
        </div>

        {isArchived && (
          <StatusMessage
            message="This project is archived. Tasks are read-only until the project is restored."
            variant="info"
          />
        )}

        <TaskFilters
          hasActiveFilters={Boolean(
            debouncedTaskSearch ||
              taskStatusFilter ||
              taskPriorityFilter ||
              taskOverdueFilter ||
              taskSortValue !== DEFAULT_TASK_SORT,
          )}
          idPrefix="project-tasks"
          onClearFilters={handleClearTaskFilters}
          onOverdueChange={(value) => {
            setIsLoadingTasks(true)
            setTasksError(null)
            setTaskOverdueFilter(value)
          }}
          onPriorityChange={(value) => {
            setIsLoadingTasks(true)
            setTasksError(null)
            setTaskPriorityFilter(value)
          }}
          onSearchChange={setTaskSearchInput}
          onSortChange={(value) => {
            setIsLoadingTasks(true)
            setTasksError(null)
            setTaskSortValue(value)
          }}
          onStatusChange={(value) => {
            setIsLoadingTasks(true)
            setTasksError(null)
            setTaskStatusFilter(value)
          }}
          overdue={taskOverdueFilter}
          priority={taskPriorityFilter}
          searchInput={taskSearchInput}
          sortValue={taskSortValue}
          status={taskStatusFilter}
        />

        {tasksError && (
          <StatusMessage
            actionLabel="Retry"
            message={tasksError}
            onAction={handleRetryTasks}
            variant="error"
          />
        )}

        {isLoadingTasks ? (
          <div
            className="flex min-h-40 items-center justify-center rounded-xl border border-dt-border bg-dt-surface p-8 text-sm text-dt-text-muted"
            role="status"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-dt-border border-t-dt-primary motion-reduce:animate-none"
              />
              <span>Loading tasks...</span>
            </div>
          </div>
        ) : tasks.length === 0 && !tasksError ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-dt-border bg-dt-surface px-6 py-10 text-center">
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl border border-dt-border bg-dt-background text-dt-info">
              <Icon name="checkSquare" size={20} />
            </div>
            <h4 className="text-base font-semibold text-dt-text-main">
              {debouncedTaskSearch ||
              taskStatusFilter ||
              taskPriorityFilter ||
              taskOverdueFilter
                ? 'No matching tasks'
                : 'No tasks yet'}
            </h4>
            <p className="mt-1 max-w-md text-sm text-dt-text-muted">
              {debouncedTaskSearch ||
              taskStatusFilter ||
              taskPriorityFilter ||
              taskOverdueFilter
                ? 'Try adjusting your search or filters to see more tasks.'
                : isArchived
                  ? 'Restore this project to add tasks.'
                  : 'Create the first task to start tracking progress.'}
            </p>
            {debouncedTaskSearch ||
            taskStatusFilter ||
            taskPriorityFilter ||
            taskOverdueFilter ? (
              <button
                className="mt-4 rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover"
                onClick={handleClearTaskFilters}
                type="button"
              >
                Clear filters
              </button>
            ) : !isArchived ? (
              <button
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-dt-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover"
                onClick={() => setIsCreateTaskOpen(true)}
                type="button"
              >
                <Icon name="plus" size={16} />
                <span>Create task</span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => {
              const canDeleteTask =
                !isArchived &&
                (isOwner || Boolean(user?.id && task.createdBy?.id === user.id))

              return (
                <TaskCard
                  canDelete={canDeleteTask}
                  isReadOnly={isArchived}
                  isUpdatingStatus={updatingStatusIds.has(task.id)}
                  key={task.id}
                  onDelete={(selected) => {
                    setDeleteTaskError(null)
                    setDeletingTask(selected)
                  }}
                  onEdit={(selected) => {
                    setActionError(null)
                    setEditingTask(selected)
                  }}
                  onStatusChange={handleTaskStatusChange}
                  showProjectLink={false}
                  task={task}
                />
              )
            })}
          </div>
        )}
      </section>

      <ProjectFormModal
        isOpen={isEditOpen}
        mode="edit"
        onClose={handleCloseEdit}
        onSubmit={handleUpdateProject}
        project={project}
      />

      <ConfirmDialog
        cancelLabel="Cancel"
        confirmBusyLabel="Archiving..."
        confirmLabel="Archive project"
        error={archiveError}
        isBusy={isArchiving}
        isOpen={isArchiveOpen}
        message={`Archive "${project.name}"? The project and any linked tasks will be preserved, and you can restore it to Active later.`}
        onCancel={handleCloseArchive}
        onConfirm={handleConfirmArchive}
        title="Archive project"
      />

      <TaskFormModal
        fixedProjectId={project.id}
        isOpen={isCreateTaskOpen}
        mode="create"
        onClose={handleCloseCreateTask}
        onSubmit={handleCreateTask}
      />

      <TaskFormModal
        isOpen={Boolean(editingTask)}
        mode="edit"
        onClose={handleCloseEditTask}
        onSubmit={handleUpdateTask}
        task={editingTask}
      />

      <ConfirmDialog
        cancelLabel="Cancel"
        confirmBusyLabel="Deleting..."
        confirmLabel="Delete task"
        error={deleteTaskError}
        isBusy={isDeletingTask}
        isOpen={Boolean(deletingTask)}
        message={
          deletingTask
            ? `Permanently delete "${deletingTask.title}"? The parent project "${project.name}" will remain intact.`
            : ''
        }
        onCancel={handleCloseDeleteTask}
        onConfirm={handleConfirmDeleteTask}
        title="Delete task"
        variant="danger"
      />
    </div>
  )
}

export default ProjectDetailsPage
