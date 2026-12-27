import { useRef, useState } from 'react'
import {
  TASK_LIMITS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../utils/constants.js'
import {
  isValidDateInput,
  toDateInputValue,
} from '../../utils/formatDate.js'
import Modal from '../common/Modal.jsx'
import StatusMessage from '../common/StatusMessage.jsx'

function validateTaskForm({
  title,
  description,
  projectId,
  status,
  priority,
  dueDate,
  isEditMode,
}) {
  const errors = {}
  const trimmedTitle = title.trim()
  const trimmedDescription = description.trim()

  if (
    trimmedTitle.length < TASK_LIMITS.TITLE_MIN ||
    trimmedTitle.length > TASK_LIMITS.TITLE_MAX
  ) {
    errors.title = `Task title must be between ${TASK_LIMITS.TITLE_MIN} and ${TASK_LIMITS.TITLE_MAX} characters.`
  }

  if (trimmedDescription.length > TASK_LIMITS.DESCRIPTION_MAX) {
    errors.description = `Task description must not exceed ${TASK_LIMITS.DESCRIPTION_MAX} characters.`
  }

  if (!isEditMode && !projectId) {
    errors.project = 'Please select a project.'
  }

  if (!TASK_STATUSES.includes(status)) {
    errors.status = 'Status must be Todo, In Progress, In Review, or Completed.'
  }

  if (!TASK_PRIORITIES.includes(priority)) {
    errors.priority = 'Priority must be Low, Medium, High, or Urgent.'
  }

  if (dueDate && !isValidDateInput(dueDate)) {
    errors.dueDate = 'Due date must be a valid date.'
  }

  return errors
}

function TaskFormContent({
  mode,
  task,
  projects,
  fixedProjectId,
  onSubmit,
  onClose,
}) {
  const isEditMode = mode === 'edit'
  const isSubmittingRef = useRef(false)
  const showProjectSelect = !isEditMode && !fixedProjectId

  const initialProjectId = isEditMode
    ? task?.project?.id || ''
    : fixedProjectId || (projects.length === 1 ? projects[0].id : '')

  const [title, setTitle] = useState(isEditMode ? task?.title || '' : '')
  const [description, setDescription] = useState(
    isEditMode ? task?.description || '' : '',
  )
  const [projectId, setProjectId] = useState(initialProjectId)
  const [status, setStatus] = useState(
    isEditMode && TASK_STATUSES.includes(task?.status) ? task.status : 'Todo',
  )
  const [priority, setPriority] = useState(
    isEditMode && TASK_PRIORITIES.includes(task?.priority) ? task.priority : 'Medium',
  )
  const [dueDate, setDueDate] = useState(
    isEditMode ? toDateInputValue(task?.dueDate) : '',
  )
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmittingRef.current) {
      return
    }

    const validationErrors = validateTaskForm({
      title,
      description,
      projectId,
      status,
      priority,
      dueDate,
      isEditMode,
    })

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setFormError('Please fix the highlighted fields and try again.')
      return
    }

    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()

    const payload = isEditMode
      ? {
          title: trimmedTitle,
          description: trimmedDescription,
          status,
          priority,
          dueDate: dueDate || null,
        }
      : {
          title: trimmedTitle,
          project: projectId,
          status,
          priority,
          ...(trimmedDescription ? { description: trimmedDescription } : {}),
          ...(dueDate ? { dueDate } : {}),
        }

    isSubmittingRef.current = true
    setIsSubmitting(true)
    setFieldErrors({})
    setFormError(null)

    try {
      await onSubmit(payload)
    } catch (error) {
      setFieldErrors(error.fieldErrors || {})
      setFormError(error.message || 'Unable to save task. Please try again.')
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      description={
        isEditMode
          ? 'Update task details, status, priority, or due date.'
          : 'Add a clear task to track progress within a project.'
      }
      disableClose={isSubmitting}
      isOpen
      onClose={onClose}
      title={isEditMode ? 'Edit task' : 'Create task'}
    >
      <form className="space-y-4" noValidate onSubmit={handleSubmit}>
        {formError && <StatusMessage message={formError} variant="error" />}

        {isEditMode && task?.project?.name && (
          <div className="rounded-lg border border-dt-border-subtle bg-dt-background px-3 py-2 text-xs text-dt-text-muted">
            <span className="font-medium text-dt-text-secondary">Project:</span>{' '}
            {task.project.name}
            {task.createdBy?.name && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-medium text-dt-text-secondary">Created by:</span>{' '}
                {task.createdBy.name}
              </>
            )}
          </div>
        )}

        <div>
          <label
            className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
            htmlFor="task-title"
          >
            Title <span className="text-dt-error">*</span>
          </label>
          <input
            aria-describedby={fieldErrors.title ? 'task-title-error' : undefined}
            aria-invalid={Boolean(fieldErrors.title)}
            className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
              fieldErrors.title ? 'border-dt-error' : 'border-dt-border'
            }`}
            disabled={isSubmitting}
            id="task-title"
            maxLength={TASK_LIMITS.TITLE_MAX}
            name="title"
            onChange={(event) => {
              setTitle(event.target.value)
              if (fieldErrors.title) {
                setFieldErrors((prev) => ({ ...prev, title: undefined }))
              }
            }}
            placeholder="e.g., Add task validation rules"
            required
            type="text"
            value={title}
          />
          {fieldErrors.title && (
            <p className="mt-1.5 text-xs text-dt-error" id="task-title-error">
              {fieldErrors.title}
            </p>
          )}
        </div>

        {showProjectSelect && (
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="task-project"
            >
              Project <span className="text-dt-error">*</span>
            </label>
            <select
              aria-describedby={fieldErrors.project ? 'task-project-error' : undefined}
              aria-invalid={Boolean(fieldErrors.project)}
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.project ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="task-project"
              name="project"
              onChange={(event) => {
                setProjectId(event.target.value)
                if (fieldErrors.project) {
                  setFieldErrors((prev) => ({ ...prev, project: undefined }))
                }
              }}
              required
              value={projectId}
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            {fieldErrors.project && (
              <p className="mt-1.5 text-xs text-dt-error" id="task-project-error">
                {fieldErrors.project}
              </p>
            )}
          </div>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              className="text-sm font-medium text-dt-text-secondary"
              htmlFor="task-description"
            >
              Description
            </label>
            <span className="text-xs text-dt-text-muted">
              {description.trim().length} / {TASK_LIMITS.DESCRIPTION_MAX}
            </span>
          </div>
          <textarea
            aria-describedby={
              fieldErrors.description ? 'task-description-error' : undefined
            }
            aria-invalid={Boolean(fieldErrors.description)}
            className={`w-full resize-y rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
              fieldErrors.description ? 'border-dt-error' : 'border-dt-border'
            }`}
            disabled={isSubmitting}
            id="task-description"
            name="description"
            onChange={(event) => {
              setDescription(event.target.value)
              if (fieldErrors.description) {
                setFieldErrors((prev) => ({ ...prev, description: undefined }))
              }
            }}
            placeholder="Add context, acceptance criteria, or notes."
            rows={4}
            value={description}
          />
          {fieldErrors.description && (
            <p className="mt-1.5 text-xs text-dt-error" id="task-description-error">
              {fieldErrors.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="task-status"
            >
              Status
            </label>
            <select
              aria-describedby={fieldErrors.status ? 'task-status-error' : undefined}
              aria-invalid={Boolean(fieldErrors.status)}
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.status ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="task-status"
              name="status"
              onChange={(event) => {
                setStatus(event.target.value)
                if (fieldErrors.status) {
                  setFieldErrors((prev) => ({ ...prev, status: undefined }))
                }
              }}
              value={status}
            >
              {TASK_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {fieldErrors.status && (
              <p className="mt-1.5 text-xs text-dt-error" id="task-status-error">
                {fieldErrors.status}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="task-priority"
            >
              Priority
            </label>
            <select
              aria-describedby={fieldErrors.priority ? 'task-priority-error' : undefined}
              aria-invalid={Boolean(fieldErrors.priority)}
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.priority ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="task-priority"
              name="priority"
              onChange={(event) => {
                setPriority(event.target.value)
                if (fieldErrors.priority) {
                  setFieldErrors((prev) => ({ ...prev, priority: undefined }))
                }
              }}
              value={priority}
            >
              {TASK_PRIORITIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {fieldErrors.priority && (
              <p className="mt-1.5 text-xs text-dt-error" id="task-priority-error">
                {fieldErrors.priority}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="task-due-date"
            >
              Due date
            </label>
            <input
              aria-describedby={fieldErrors.dueDate ? 'task-due-date-error' : undefined}
              aria-invalid={Boolean(fieldErrors.dueDate)}
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main scheme-dark focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.dueDate ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="task-due-date"
              name="dueDate"
              onChange={(event) => {
                setDueDate(event.target.value)
                if (fieldErrors.dueDate) {
                  setFieldErrors((prev) => ({ ...prev, dueDate: undefined }))
                }
              }}
              type="date"
              value={dueDate}
            />
            {fieldErrors.dueDate && (
              <p className="mt-1.5 text-xs text-dt-error" id="task-due-date-error">
                {fieldErrors.dueDate}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-dt-border-subtle pt-4 sm:flex-row sm:justify-end">
          <button
            className="rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-lg bg-dt-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-dt-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? isEditMode
                ? 'Saving...'
                : 'Creating...'
              : isEditMode
                ? 'Save changes'
                : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function TaskFormModal({
  isOpen,
  mode = 'create',
  task = null,
  projects = [],
  fixedProjectId = '',
  onSubmit,
  onClose,
}) {
  if (!isOpen) {
    return null
  }

  const formKey =
    mode === 'edit'
      ? `edit-${task?.id ?? 'unknown'}-${task?.updatedAt ?? ''}`
      : `create-${fixedProjectId || 'any'}`

  return (
    <TaskFormContent
      fixedProjectId={fixedProjectId}
      key={formKey}
      mode={mode}
      onClose={onClose}
      onSubmit={onSubmit}
      projects={projects}
      task={task}
    />
  )
}

export default TaskFormModal
