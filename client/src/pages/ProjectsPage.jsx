import { useCallback, useEffect, useState } from 'react'
import Icon from '../components/common/Icon.jsx'
import StatusMessage from '../components/common/StatusMessage.jsx'
import ProjectCard from '../components/projects/ProjectCard.jsx'
import ProjectFormModal from '../components/projects/ProjectFormModal.jsx'
import { useAuth } from '../hooks/useAuth.js'
import {
  createProject,
  getProjects,
  isRequestCanceled,
} from '../services/projectService.js'
import {
  PROJECT_FILTER_OPTIONS,
  PROJECT_LIMITS,
} from '../utils/constants.js'

const SEARCH_DEBOUNCE_MS = 250

function ProjectsPage() {
  const { user } = useAuth()

  const [projects, setProjects] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [refreshTick, setRefreshTick] = useState(0)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)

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

    async function loadProjects() {
      try {
        const fetchedProjects = await getProjects(
          { status: statusFilter, search: debouncedSearch },
          { signal: controller.signal },
        )
        setProjects(fetchedProjects)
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

    loadProjects()

    return () => {
      controller.abort()
    }
  }, [statusFilter, debouncedSearch, refreshTick])

  const hasActiveFilters = Boolean(statusFilter || debouncedSearch)

  function handleStatusChange(event) {
    setIsLoading(true)
    setError(null)
    setStatusFilter(event.target.value)
  }

  function handleClearFilters() {
    setIsLoading(true)
    setError(null)
    setStatusFilter('')
    setSearchInput('')
    setDebouncedSearch('')
  }

  function handleRetry() {
    setIsLoading(true)
    setError(null)
    setRefreshTick((prev) => prev + 1)
  }

  const handleCloseCreateModal = useCallback(() => {
    setIsCreateOpen(false)
  }, [])

  async function handleCreateProject(payload) {
    const result = await createProject(payload)
    setIsCreateOpen(false)
    setSuccessMessage(result.message)
    setIsLoading(true)
    setError(null)
    setRefreshTick((prev) => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-dt-text-main">
            Projects
          </h2>
          <p className="mt-1 text-sm text-dt-text-muted">
            Manage personal and shared development projects in one place.
          </p>
        </div>

        <button
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-dt-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary"
          onClick={() => {
            setSuccessMessage(null)
            setIsCreateOpen(true)
          }}
          type="button"
        >
          <Icon name="plus" size={16} />
          <span>New project</span>
        </button>
      </div>

      {successMessage && (
        <StatusMessage
          message={successMessage}
          onDismiss={() => setSuccessMessage(null)}
          variant="success"
        />
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-dt-border bg-dt-surface p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Icon
            name="search"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-dt-text-muted"
          />
          <label className="sr-only" htmlFor="projects-search">
            Search projects by name
          </label>
          <input
            className="w-full rounded-lg border border-dt-border bg-dt-background py-2 pr-3 pl-9 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary"
            id="projects-search"
            maxLength={PROJECT_LIMITS.SEARCH_MAX}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search projects..."
            type="search"
            value={searchInput}
          />
        </div>

        <div className="flex items-center gap-2 sm:w-48">
          <label className="sr-only" htmlFor="projects-status-filter">
            Filter projects by status
          </label>
          <select
            className="w-full rounded-lg border border-dt-border bg-dt-background px-3 py-2 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary"
            id="projects-status-filter"
            onChange={handleStatusChange}
            value={statusFilter}
          >
            {PROJECT_FILTER_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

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
            <span>Loading projects...</span>
          </div>
        </div>
      ) : projects.length === 0 && !error ? (
        <section className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-dt-border bg-dt-surface px-6 py-12 text-center">
          <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl border border-dt-border bg-dt-background text-dt-info">
            <Icon name="briefcase" size={22} />
          </div>
          <h3 className="text-base font-semibold text-dt-text-main">
            {hasActiveFilters ? 'No matching projects' : 'No projects yet'}
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-dt-text-muted">
            {hasActiveFilters
              ? 'Try adjusting your search query or status filter to see more projects.'
              : 'Create your first project to organize milestones, track deadlines, and prepare for tasks.'}
          </p>
          {hasActiveFilters ? (
            <button
              className="mt-5 rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover"
              onClick={handleClearFilters}
              type="button"
            >
              Clear filters
            </button>
          ) : (
            <button
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-dt-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover"
              onClick={() => setIsCreateOpen(true)}
              type="button"
            >
              <Icon name="plus" size={16} />
              <span>Create your first project</span>
            </button>
          )}
        </section>
      ) : (
        <section
          aria-label="Project list"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {projects.map((project) => (
            <ProjectCard
              currentUserId={user?.id}
              key={project.id}
              project={project}
            />
          ))}
        </section>
      )}

      <ProjectFormModal
        isOpen={isCreateOpen}
        mode="create"
        onClose={handleCloseCreateModal}
        onSubmit={handleCreateProject}
      />
    </div>
  )
}

export default ProjectsPage
