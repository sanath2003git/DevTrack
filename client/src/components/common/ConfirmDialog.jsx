import Modal from './Modal.jsx'
import StatusMessage from './StatusMessage.jsx'

const confirmVariantClasses = {
  warning:
    'bg-dt-warning text-dt-background focus-visible:outline-dt-warning',
  danger: 'bg-dt-error text-white focus-visible:outline-dt-error',
}

function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  confirmBusyLabel = 'Processing...',
  cancelLabel = 'Cancel',
  variant = 'warning',
  isBusy = false,
  error = null,
  onConfirm,
  onCancel,
}) {
  const confirmButtonClass =
    confirmVariantClasses[variant] || confirmVariantClasses.warning

  return (
    <Modal
      description={message}
      disableClose={isBusy}
      isOpen={isOpen}
      maxWidthClass="max-w-md"
      onClose={onCancel}
      title={title}
    >
      {error && <StatusMessage className="mb-4" message={error} variant="error" />}

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <button
          className="rounded-lg border border-dt-border bg-dt-background px-4 py-2 text-sm font-medium text-dt-text-main transition-colors hover:bg-dt-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dt-primary disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isBusy}
          onClick={onCancel}
          type="button"
        >
          {cancelLabel}
        </button>
        <button
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${confirmButtonClass}`}
          disabled={isBusy}
          onClick={onConfirm}
          type="button"
        >
          {isBusy ? confirmBusyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
