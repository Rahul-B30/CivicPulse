import '../../css/NotificationBadge.css'

function NotificationBadge({ unreadCount }) {
  let numericCount = NaN
  let isValidInput = false

  if (typeof unreadCount === 'number') {
    isValidInput = true
    numericCount = unreadCount
  } else if (typeof unreadCount === 'string') {
    let trimmedCount = unreadCount.trim()

    if (/^\d+$/.test(trimmedCount)) {
      isValidInput = true
      numericCount = Number(trimmedCount)
    }
  }

  let isValidCount =
    isValidInput &&
    Number.isFinite(numericCount) &&
    Number.isInteger(numericCount) &&
    numericCount > 0

  if (!isValidCount) {
    return null
  }

  let displayCount = numericCount > 99 ? '99+' : String(numericCount)
  let accessibleLabel =
    numericCount > 99
      ? 'More than 99 unread notifications'
      : `${numericCount} unread ${
          numericCount === 1 ? 'notification' : 'notifications'
        }`

  return (
    <span
      className="notification-badge"
      aria-label={accessibleLabel}
    >
      {displayCount}
    </span>
  )
}

export default NotificationBadge
