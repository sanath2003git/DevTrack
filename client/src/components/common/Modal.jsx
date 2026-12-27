import { useEffect, useId, useRef } from 'react'
import Icon from './Icon.jsx'

function Modal({ isOpen, title, description, onClose, disableClose = false, children, maxWidthClass = 'max-w-lg' }) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const previousFocusedElement = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const frameId = window.requestAnimationFrame(() => {
      const dialogElement = dialogRef.current
      if (!dialogElement) {
        return
      }

      const focusTarget = dialogElement.querySelector(
        'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])',
      )
      if (focusTarget) {
        focusTarget.focus()
      } else {
        dialogElement.focus()
      }
    })

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !disableClose) {
        event.stopPropagation()
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      window.cancelAnimationFrame(frameId)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow

      if (previousFocusedElement && typeof previousFocusedElement.focus === 'function') {
        previousFocusedElement.focus()
      }
    }
  }, [isOpen, onClose, disableClose])

  if (!isOpen) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !disableClose) {
          onClose()
        }
      }}
    >
      <div
        aria-describedby={description ? descriptionId : undefined}
        aria-labelledby={titleId}
        aria-modal="true"
        className={`relative w-full ${maxWidthClass} rounded-xl border border-dt-border bg-dt-surface p-6 shadow-dt-modal focus:outline-none`}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-dt-text-main" id={titleId}>
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-dt-text-muted" id={descriptionId}>
                {description}
              </p>
            )}
          </div>
          <button
            aria-label="Close dialog"
            className="shrink-0 rounded-lg border border-transparent p-1.5 text-dt-text-muted transition-colors hover:border-dt-border hover:bg-dt-surface-hover hover:text-dt-text-main disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disableClose}
            onClick={onClose}
            type="button"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  )
}

export default Modal
