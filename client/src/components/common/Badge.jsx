import Icon from './Icon.jsx'

function Badge({ label, icon, className = '' }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${className}`}
    >
      {icon ? (
        <Icon name={icon} size={12} />
      ) : (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      )}
      <span>{label}</span>
    </span>
  )
}

export default Badge
