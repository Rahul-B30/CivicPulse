import { useContext } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Card from '../../components/common/Card'
import NotificationList from './NotificationList'
import { NotificationContext } from '../../context/NotificationContext.jsx'
import '../../css/Notifications.css'

function Notifications() {
  let { notifications, loading, error, markAsRead } = useContext(
    NotificationContext,
  )
  let notificationItems = Array.isArray(notifications) ? notifications : []

  return (
    <DashboardLayout>
      <section className="notifications-page">
        <header className="notifications-header">
          <h1>Notifications</h1>
          <p className="notifications-subtitle">
            Stay updated on activity related to your complaints.
          </p>
        </header>

        {loading && (
          <p className="notifications-status" role="status">
            Loading notifications...
          </p>
        )}

        {!loading && error && (
          <p className="notifications-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && notificationItems.length === 0 && (
          <Card className="notifications-empty">
            <p className="notifications-empty-message">
              No notifications yet.
            </p>
          </Card>
        )}

        {!loading && !error && notificationItems.length > 0 && (
          <NotificationList
            notifications={notificationItems}
            onMarkAsRead={markAsRead}
          />
        )}
      </section>
    </DashboardLayout>
  )
}

export default Notifications
