import Icon from './Icon.jsx'

const variantStyles = {
  error: {
    container: 'border-dt-error/40 bg-dt-error/10 text-dt-text-main',
    icon: 'text-dt-error',
    iconName: 'alertCircle',
    role: 'alert',
  },
  success: {
    container: 'border-dt-success/40 bg-dt-success/10 text-dt-text-main',
    icon: 'text-dt-success',
    iconName: 'checkCircle',
    role: 'status',
  },
  info: {
    container: 'border-dt-info/35 bg-dt-info/10 text-dt-text-main',
    icon: 'text-dt-info',
    iconName: 'alertCircle',
    role: 'status',
  },
}

function StatusMessage({ variant = 'info', message, onDismiss, actionLabel, onAction, className = '' }) {
  if (!message) {
    return null
  }

  const style = variantStyles[variant] || variantStyles.info

  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border p-3 text-sm ${style.container} ${className}`}
      role={style.role}
    >
      <Icon
        name={style.iconName}
        size={18}
        className={`mt-0.5 shrink-0 ${style.icon}`}
      />
      <div className="min-w-0 flex-1">
        <p className="break-words">{message}</p>
        {actionLabel && onAction && (
          <button
            className="mt-2 text-xs font-medium text-dt-info underline hover:text-dt-text-main"
            onClick={onAction}
            type="button"
          >
            {actionLabel}
          </button>
        )}
      </div>
      {onDismiss && (
        <button
          aria-label="Dismiss message"
          className="shrink-0 rounded-md p-0.5 text-dt-text-muted transition-colors hover:bg-dt-surface-hover hover:text-dt-text-main"
          onClick={onDismiss}
          type="button"
        >
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  )
}

export default StatusMessage
