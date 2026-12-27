import { useRef, useState } from 'react'
import {
  EDITABLE_PROJECT_STATUSES,
  PROJECT_LIMITS,
} from '../../utils/constants.js'
import {
  isValidDateInput,
  toDateInputValue,
} from '../../utils/formatDate.js'
import Modal from '../common/Modal.jsx'
import StatusMessage from '../common/StatusMessage.jsx'

function validateProjectForm({ name, description, deadline, status, showStatusField }) {
  const errors = {}
  const trimmedName = name.trim()
  const trimmedDescription = description.trim()

  if (
    trimmedName.length < PROJECT_LIMITS.NAME_MIN ||
    trimmedName.length > PROJECT_LIMITS.NAME_MAX
  ) {
    errors.name = `Project name must be between ${PROJECT_LIMITS.NAME_MIN} and ${PROJECT_LIMITS.NAME_MAX} characters.`
  }

  if (trimmedDescription.length > PROJECT_LIMITS.DESCRIPTION_MAX) {
    errors.description = `Project description must not exceed ${PROJECT_LIMITS.DESCRIPTION_MAX} characters.`
  }

  if (deadline && !isValidDateInput(deadline)) {
    errors.deadline = 'Deadline must be a valid date.'
  }

  if (showStatusField && !EDITABLE_PROJECT_STATUSES.includes(status)) {
    errors.status = 'Status must be Active, On Hold, or Completed.'
  }

  return errors
}

function ProjectFormContent({ mode, project, onSubmit, onClose }) {
  const isEditMode = mode === 'edit'
  const isArchivedProject = isEditMode && project?.status === 'Archived'
  const showStatusField = isEditMode && !isArchivedProject
  const isSubmittingRef = useRef(false)

  const [name, setName] = useState(isEditMode ? project?.name || '' : '')
  const [description, setDescription] = useState(
    isEditMode ? project?.description || '' : '',
  )
  const [deadline, setDeadline] = useState(
    isEditMode ? toDateInputValue(project?.deadline) : '',
  )
  const [status, setStatus] = useState(
    showStatusField && EDITABLE_PROJECT_STATUSES.includes(project?.status)
      ? project.status
      : 'Active',
  )
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmittingRef.current) {
      return
    }

    const validationErrors = validateProjectForm({
      name,
      description,
      deadline,
      status,
      showStatusField,
    })

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setFormError('Please fix the highlighted fields and try again.')
      return
    }

    const trimmedName = name.trim()
    const trimmedDescription = description.trim()
    const payload = { name: trimmedName }

    if (isEditMode) {
      payload.description = trimmedDescription
      payload.deadline = deadline || null
      if (showStatusField) {
        payload.status = status
      }
    } else {
      if (trimmedDescription) {
        payload.description = trimmedDescription
      }
      if (deadline) {
        payload.deadline = deadline
      }
    }

    isSubmittingRef.current = true
    setIsSubmitting(true)
    setFieldErrors({})
    setFormError(null)

    try {
      await onSubmit(payload)
    } catch (error) {
      setFieldErrors(error.fieldErrors || {})
      setFormError(error.message || 'Unable to save project. Please try again.')
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      description={
        isEditMode
          ? 'Update your project details.'
          : 'Organize your work with a clear scope and optional deadline.'
      }
      disableClose={isSubmitting}
      isOpen
      onClose={onClose}
      title={isEditMode ? 'Edit project' : 'Create project'}
    >
      <form className="space-y-4" noValidate onSubmit={handleSubmit}>
        {formError && <StatusMessage message={formError} variant="error" />}

        {isArchivedProject && (
          <StatusMessage
            message="This project is archived. Use the Restore button on the project page to make it Active again."
            variant="info"
          />
        )}

        <div>
          <label
            className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
            htmlFor="project-name"
          >
            Project name <span className="text-dt-error">*</span>
          </label>
          <input
            aria-describedby={fieldErrors.name ? 'project-name-error' : undefined}
            aria-invalid={Boolean(fieldErrors.name)}
            className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
              fieldErrors.name ? 'border-dt-error' : 'border-dt-border'
            }`}
            disabled={isSubmitting}
            id="project-name"
            maxLength={PROJECT_LIMITS.NAME_MAX}
            name="name"
            onChange={(event) => {
              setName(event.target.value)
              if (fieldErrors.name) {
                setFieldErrors((prev) => ({ ...prev, name: undefined }))
              }
            }}
            placeholder="e.g., DevTrack Web App"
            required
            type="text"
            value={name}
          />
          {fieldErrors.name && (
            <p className="mt-1.5 text-xs text-dt-error" id="project-name-error">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              className="text-sm font-medium text-dt-text-secondary"
              htmlFor="project-description"
            >
              Description
            </label>
            <span className="text-xs text-dt-text-muted">
              {description.trim().length} / {PROJECT_LIMITS.DESCRIPTION_MAX}
            </span>
          </div>
          <textarea
            aria-describedby={
              fieldErrors.description ? 'project-description-error' : undefined
            }
            aria-invalid={Boolean(fieldErrors.description)}
            className={`w-full resize-y rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main placeholder:text-dt-text-muted focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
              fieldErrors.description ? 'border-dt-error' : 'border-dt-border'
            }`}
            disabled={isSubmitting}
            id="project-description"
            name="description"
            onChange={(event) => {
              setDescription(event.target.value)
              if (fieldErrors.description) {
                setFieldErrors((prev) => ({ ...prev, description: undefined }))
              }
            }}
            placeholder="Briefly describe the project goals or deliverables."
            rows={4}
            value={description}
          />
          {fieldErrors.description && (
            <p className="mt-1.5 text-xs text-dt-error" id="project-description-error">
              {fieldErrors.description}
            </p>
          )}
        </div>

        <div className={`grid grid-cols-1 gap-4 ${showStatusField ? 'sm:grid-cols-2' : ''}`}>
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
              htmlFor="project-deadline"
            >
              Deadline
            </label>
            <input
              aria-describedby={fieldErrors.deadline ? 'project-deadline-error' : undefined}
              aria-invalid={Boolean(fieldErrors.deadline)}
              className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main scheme-dark focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                fieldErrors.deadline ? 'border-dt-error' : 'border-dt-border'
              }`}
              disabled={isSubmitting}
              id="project-deadline"
              name="deadline"
              onChange={(event) => {
                setDeadline(event.target.value)
                if (fieldErrors.deadline) {
                  setFieldErrors((prev) => ({ ...prev, deadline: undefined }))
                }
              }}
              type="date"
              value={deadline}
            />
            {fieldErrors.deadline && (
              <p className="mt-1.5 text-xs text-dt-error" id="project-deadline-error">
                {fieldErrors.deadline}
              </p>
            )}
          </div>

          {showStatusField && (
            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-dt-text-secondary"
                htmlFor="project-status"
              >
                Status
              </label>
              <select
                aria-describedby={fieldErrors.status ? 'project-status-error' : undefined}
                aria-invalid={Boolean(fieldErrors.status)}
                className={`w-full rounded-lg border bg-dt-background px-3 py-2.5 text-sm text-dt-text-main focus:outline-none focus:ring-2 focus:ring-dt-primary disabled:opacity-60 ${
                  fieldErrors.status ? 'border-dt-error' : 'border-dt-border'
                }`}
                disabled={isSubmitting}
                id="project-status"
                name="status"
                onChange={(event) => {
                  setStatus(event.target.value)
                  if (fieldErrors.status) {
                    setFieldErrors((prev) => ({ ...prev, status: undefined }))
                  }
                }}
                value={status}
              >
                {EDITABLE_PROJECT_STATUSES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {fieldErrors.status && (
                <p className="mt-1.5 text-xs text-dt-error" id="project-status-error">
                  {fieldErrors.status}
                </p>
              )}
            </div>
          )}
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
                : 'Create project'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function ProjectFormModal({ isOpen, mode = 'create', project = null, onSubmit, onClose }) {
  if (!isOpen) {
    return null
  }

  const formKey = mode === 'edit' ? `edit-${project?.id ?? 'unknown'}-${project?.updatedAt ?? ''}` : 'create'

  return (
    <ProjectFormContent
      key={formKey}
      mode={mode}
      onClose={onClose}
      onSubmit={onSubmit}
      project={project}
    />
  )
}

export default ProjectFormModal
