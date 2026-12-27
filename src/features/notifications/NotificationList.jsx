import NotificationItem from './NotificationItem'
import '../../css/NotificationList.css'

function NotificationList({ notifications, onMarkAsRead }) {
  let notificationItems = Array.isArray(notifications) ? notifications : []

  if (notificationItems.length === 0) {
    return (
      <div className="notification-list">
        <p className="notification-list-empty">No notifications yet.</p>
      </div>
    )
  }

  return (
    <div className="notification-list">
      {notificationItems.map((notification, index) => {
        let notificationKey =
          notification != null &&
          notification.id != null &&
          String(notification.id).trim() !== ''
            ? String(notification.id)
            : `notification-${index}`

        return (
          <NotificationItem
            key={notificationKey}
            notification={notification}
            onMarkAsRead={onMarkAsRead}
          />
        )
      })}
    </div>
  )
}

export default NotificationList
