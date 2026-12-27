import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/common/Badge.jsx'
import ConfirmDialog from '../components/common/ConfirmDialog.jsx'
import Icon from '../components/common/Icon.jsx'
import StatusMessage from '../components/common/StatusMessage.jsx'
import TaskCard from '../components/tasks/TaskCard.jsx'
import TaskFilters from '../components/tasks/TaskFilters.jsx'
import TaskFormModal from '../components/tasks/TaskFormModal.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { getProjects } from '../services/projectService.js'
import {
  createTask,
  deleteTask,
  getTasks,
  isRequestCanceled,
  updateTask,
  updateTaskStatus,
} from '../services/taskService.js'
import { PROJECT_STATUS_META } from '../utils/constants.js'

const SEARCH_DEBOUNCE_MS = 250
const DEFAULT_SORT = 'createdAt:desc'

function groupTasksByProject(tasks) {
  const groups = new Map()

  for (const task of tasks) {
    const projectId = task.project?.id || 'unknown'
    if (!groups.has(projectId)) {
      groups.set(projectId, {
        project: task.project || { id: projectId, name: 'Project', status: 'Active' },
        tasks: [],
      })
    }
    groups.get(projectId).tasks.push(task)
  }

  return [...groups.values()]
}

function TasksPage() {
  const { user } = useAuth()

  const [projects, setProjects] = useState([])
  const [projectsError, setProjectsError] = useState(null)
  const [tasks, setTasks] = useState([])

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [overdueFilter, setOverdueFilter] = useState('')
  const [sortValue, setSortValue] = useState(DEFAULT_SORT)
  const [refreshTick, setRefreshTick] = useState(0)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [deletingTask, setDeletingTask] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)
  const [updatingStatusIds, setUpdatingStatusIds] = useState(() => new Set())

  useEffect(() => {
    const controller = new AbortController()

    async function loadProjects() {
      try {
        const fetchedProjects = await getProjects({}, { signal: controller.signal })
        setProjects(fetchedProjects)
        setProjectsError(null)
      } catch (fetchError) {
        if (!isRequestCanceled(fetchError)) {
          setProjectsError(fetchError.message)
        }
      }
    }

    loadProjects()

    return () => {
      controller.abort()
    }
  }, [refreshTick])

  useEffect(() => {
    const trimmed = searchInput.trim()

    if (trimmed === debouncedSearch) {
      return undefined
    }

    const timerId = window.setTimeout(() => {
      setIsLoading(true)
      setError(null)
      setDebouncedSearch(trimmed)
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [searchInput, debouncedSearch])

  useEffect(() => {
    const controller = new AbortController()
    const [sortBy, sortOrder] = sortValue.split(':')

    async function loadTasks() {
      try {
        const fetchedTasks = await getTasks(
          {
            project: projectFilter,
            status: statusFilter,
            priority: priorityFilter,
            overdue: overdueFilter,
            search: debouncedSearch,
            sortBy,
            sortOrder,
          },
          { signal: controller.signal },
        )
        setTasks(fetchedTasks)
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

    loadTasks()

    return () => {
      controller.abort()
    }
  }, [
    projectFilter,
    statusFilter,
    priorityFilter,
    overdueFilter,
    debouncedSearch,
    sortValue,
    refreshTick,
  ])

  const activeProjects = useMemo(
    () => projects.filter((project) => project.status !== 'Archived'),
    [projects],
  )

  const projectOwnerMap = useMemo(() => {
    const map = new Map()
    for (const project of projects) {
      map.set(project.id, project.owner?.id || null)
    }
    return map
  }, [projects])

  const groupedTasks = useMemo(() => groupTasksByProject(tasks), [tasks])

  const hasActiveFilters = Boolean(
    debouncedSearch ||
      projectFilter ||
      statusFilter ||
      priorityFilter ||
      overdueFilter ||
      sortValue !== DEFAULT_SORT,
  )

  const triggerReload = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setRefreshTick((prev) => prev + 1)
  }, [])

  function handleClearFilters() {
    setIsLoading(true)
    setError(null)
    setSearchInput('')
    setDebouncedSearch('')
    setProjectFilter('')
    setStatusFilter('')
    setPriorityFilter('')
    setOverdueFilter('')
    setSortValue(DEFAULT_SORT)
  }

  const handleCloseCreate = useCallback(() => {
    setIsCreateOpen(false)
  }, [])

  const handleCloseEdit = useCallback(() => {
    setEditingTask(null)
  }, [])

  const handleCloseDelete = useCallback(() => {
    setDeletingTask(null)
    setDeleteError(null)
  }, [])

  async function handleCreateTask(payload) {
    const result = await createTask(payload)
    setIsCreateOpen(false)
    setActionError(null)
    setSuccessMessage(result.message)
    triggerReload()
  }

  async function handleUpdateTask(payload) {
    const result = await updateTask(editingTask.id, payload)
    setEditingTask(null)
    setActionError(null)
    setSuccessMessage(result.message)
    triggerReload()
  }

  async function handleStatusChange(task, nextStatus) {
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
      triggerReload()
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

  async function handleConfirmDelete() {
    if (isDeleting || !deletingTask) {
      return
    }

    setIsDeleting(true)
    setDeleteError(null)
    setActionError(null)

    try {
      const result = await deleteTask(deletingTask.id)
      setDeletingTask(null)
      setSuccessMessage(result.message)
      triggerReload()
    } catch (err) {
      setDeleteError(err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-dt-text-main">
            Tasks
          </h2>
          <p className="mt-1 text-sm text-dt-text-muted">
            Track, prioritize, and update tasks across your projects.
          </p>
        </div>

        <button
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-dt-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
          disabled={activeProjects.length === 0}
          onClick={() => {
            setSuccessMessage(null)
            setActionError(null)
            setIsCreateOpen(true)
          }}
          type="button"
        >
          <Icon name="plus" size={16} />
          <span>New task</span>
        </button>
      </div>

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

      {projectsError && (
        <StatusMessage
          actionLabel="Retry"
          message={projectsError}
          onAction={triggerReload}
          variant="error"
        />
      )}

      {!isLoading && !projectsError && activeProjects.length === 0 && (
        <StatusMessage
          message={
            projects.length === 0
              ? 'Create a project first before adding tasks.'
              : 'All accessible projects are archived. Restore a project to create new tasks.'
          }
          variant="info"
        />
      )}

      <TaskFilters
        hasActiveFilters={hasActiveFilters}
        idPrefix="tasks-page"
        onClearFilters={handleClearFilters}
        onOverdueChange={(value) => {
          setIsLoading(true)
          setError(null)
          setOverdueFilter(value)
        }}
        onPriorityChange={(value) => {
          setIsLoading(true)
          setError(null)
          setPriorityFilter(value)
        }}
        onProjectChange={(value) => {
          setIsLoading(true)
          setError(null)
          setProjectFilter(value)
        }}
        onSearchChange={setSearchInput}
        onSortChange={(value) => {
          setIsLoading(true)
          setError(null)
          setSortValue(value)
        }}
        onStatusChange={(value) => {
          setIsLoading(true)
          setError(null)
          setStatusFilter(value)
        }}
        overdue={overdueFilter}
        priority={priorityFilter}
        projectId={projectFilter}
        projects={projects}
        searchInput={searchInput}
        showProjectFilter
        sortValue={sortValue}
        status={statusFilter}
      />

      {error && (
        <StatusMessage
          actionLabel="Retry"
          message={error}
          onAction={triggerReload}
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
            <span>Loading tasks...</span>
          </div>
        </div>
      ) : tasks.length === 0 && !error ? (
        <section className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-dt-border bg-dt-surface px-6 py-12 text-center">
          <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl border border-dt-border bg-dt-background text-dt-info">
            <Icon name="checkSquare" size={22} />
          </div>
          <h3 className="text-base font-semibold text-dt-text-main">
            {hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-dt-text-muted">
            {hasActiveFilters
              ? 'Try adjusting your search or filters to see more tasks.'
              : activeProjects.length > 0
                ? 'Create your first task to start tracking priorities, statuses, and due dates.'
                : 'Head to Projects to create or restore a project, then add tasks there.'}
          </p>
          {hasActiveFilters ? (
            <button
              className="mt-5 rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover"
              onClick={handleClearFilters}
              type="button"
            >
              Clear filters
            </button>
          ) : activeProjects.length > 0 ? (
            <button
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-dt-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover"
              onClick={() => setIsCreateOpen(true)}
              type="button"
            >
              <Icon name="plus" size={16} />
              <span>Create your first task</span>
            </button>
          ) : (
            <Link
              className="mt-5 rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover"
              to="/projects"
            >
              Go to projects
            </Link>
          )}
        </section>
      ) : (
        <div className="space-y-6">
          {groupedTasks.map(({ project, tasks: projectTasks }) => {
            const isProjectArchived = project.status === 'Archived'
            const projectStatusMeta =
              PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META.Active

            return (
              <section
                aria-label={`Tasks for ${project.name}`}
                className="space-y-3"
                key={project.id}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dt-border-subtle pb-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                    <Link
                      className="inline-flex min-w-0 items-center gap-2 text-base font-semibold text-dt-text-main transition-colors hover:text-dt-info"
                      to={`/projects/${project.id}`}
                    >
                      <Icon name="briefcase" size={16} className="shrink-0 text-dt-info" />
                      <span className="truncate">{project.name}</span>
                    </Link>
                    {isProjectArchived && (
                      <Badge
                        className={projectStatusMeta.className}
                        icon={projectStatusMeta.icon}
                        label="Archived · Read-only"
                      />
                    )}
                  </div>
                  <span className="text-xs text-dt-text-muted">
                    {projectTasks.length} {projectTasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                <div className="space-y-3">
                  {projectTasks.map((task) => {
                    const projectOwnerId = projectOwnerMap.get(task.project?.id)
                    const canDelete =
                      !isProjectArchived &&
                      Boolean(
                        user?.id &&
                          (projectOwnerId === user.id || task.createdBy?.id === user.id),
                      )

                    return (
                      <TaskCard
                        canDelete={canDelete}
                        isReadOnly={isProjectArchived}
                        isUpdatingStatus={updatingStatusIds.has(task.id)}
                        key={task.id}
                        onDelete={(selected) => {
                          setDeleteError(null)
                          setDeletingTask(selected)
                        }}
                        onEdit={(selected) => {
                          setActionError(null)
                          setEditingTask(selected)
                        }}
                        onStatusChange={handleStatusChange}
                        showProjectLink={false}
                        task={task}
                      />
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}

      <TaskFormModal
        isOpen={isCreateOpen}
        mode="create"
        onClose={handleCloseCreate}
        onSubmit={handleCreateTask}
        projects={activeProjects}
      />

      <TaskFormModal
        isOpen={Boolean(editingTask)}
        mode="edit"
        onClose={handleCloseEdit}
        onSubmit={handleUpdateTask}
        task={editingTask}
      />

      <ConfirmDialog
        cancelLabel="Cancel"
        confirmBusyLabel="Deleting..."
        confirmLabel="Delete task"
        error={deleteError}
        isBusy={isDeleting}
        isOpen={Boolean(deletingTask)}
        message={
          deletingTask
            ? `Permanently delete "${deletingTask.title}"? Its parent project will remain intact.`
            : ''
        }
        onCancel={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        title="Delete task"
        variant="danger"
      />
    </div>
  )
}

export default TasksPage
