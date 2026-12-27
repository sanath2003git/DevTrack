const utcDateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const localDateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

export function formatDeadline(value) {
  if (!value) {
    return 'No deadline'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'No deadline' : utcDateFormatter.format(date)
}

export function formatDate(value) {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : localDateFormatter.format(date)
}

export function toDateInputValue(value) {
  if (!value || typeof value !== 'string') {
    return ''
  }

  const isoDateMatch = /^(\d{4}-\d{2}-\d{2})/.exec(value)
  if (isoDateMatch) {
    return isoDateMatch[1]
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

export function isValidDateInput(value) {
  if (!value) {
    return true
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) {
    return false
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const parsed = new Date(Date.UTC(year, month - 1, day))

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  )
}
