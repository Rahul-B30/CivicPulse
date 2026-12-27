import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import '../../css/NotificationItem.css'

function getNotificationTypeLabel(type) {
  let normalizedType = String(type || '').trim()

  if (normalizedType === '') {
    return 'Update'
  }

  return normalizedType.charAt(0).toUpperCase() + normalizedType.slice(1)
}

function getNotificationDateTimeLabel(value) {
  if (value == null || String(value).trim() === '') {
    return 'Date not available'
  }

  let parsedDate = new Date(String(value))

  if (Number.isNaN(parsedDate.getTime())) {
    return String(value)
  }

  return parsedDate.toLocaleString()
}

function NotificationItem({ notification, onMarkAsRead }) {
  let notificationData =
    notification != null && typeof notification === 'object'
      ? notification
      : {}
  let isRead = notificationData.isRead === true
  let title =
    notificationData.title != null &&
    String(notificationData.title).trim() !== ''
      ? String(notificationData.title)
      : 'Notification'
  let message =
    notificationData.message != null &&
    String(notificationData.message).trim() !== ''
      ? String(notificationData.message)
      : 'No message provided.'
  let dateTimeLabel = getNotificationDateTimeLabel(
    notificationData.createdAt,
  )
  let cardClassName = isRead
    ? 'notification-item'
    : 'notification-item notification-item--unread'
  let statusClassName = isRead
    ? 'notification-item-status'
    : 'notification-item-status notification-item-status--unread'
  let hasValidNotificationId =
    notificationData.id != null &&
    String(notificationData.id).trim() !== ''

  let handleMarkAsReadClick = () => {
    if (hasValidNotificationId && typeof onMarkAsRead === 'function') {
      onMarkAsRead(notificationData.id)
    }
  }

  return (
    <Card className={cardClassName} title={title}>
      <p className="notification-item-message">{message}</p>

      <p className="notification-item-meta">
        <span className="notification-item-type">
          {getNotificationTypeLabel(notificationData.type)}
        </span>
        <span className="notification-item-date">{dateTimeLabel}</span>
        <span className={statusClassName}>{isRead ? 'Read' : 'Unread'}</span>
      </p>

      {!isRead && (
        <div className="notification-item-actions">
          <Button
            variant="secondary"
            onClick={handleMarkAsReadClick}
            disabled={!hasValidNotificationId}
          >
            Mark as Read
          </Button>
        </div>
      )}
    </Card>
  )
}

export default NotificationItem
