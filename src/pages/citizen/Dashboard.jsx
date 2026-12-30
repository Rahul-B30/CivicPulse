import { useContext, useState, useEffect } from 'react'
import { AuthContext } from '../../context/AuthContext'
import Card from '../../components/common/Card'
import api from '../../services/api.js'
import '../../css/Dashboard.css'

function Dashboard() {
  let { user } = useContext(AuthContext)
  let [complaints, setComplaints] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let [activityLogs, setActivityLogs] = useState([])
  let [activityLoading, setActivityLoading] = useState(true)
  let [activityError, setActivityError] = useState('')

  useEffect(() => {
    api.get('/complaints').then((response) => {
        let complaintData = Array.isArray(response.data) ? response.data : []
        setComplaints(complaintData)
        setError('')
        setLoading(false)
      }).catch(() => {
        setError('Unable to load complaints. Please try again later.')
        setLoading(false)
      })

    api.get('/activityLogs').then((response) => {
        let activityData = Array.isArray(response.data) ? response.data : []
        let visibleActivityData = activityData.filter(
          (activity) => activity?.audience !== 'admin',
        )
        setActivityLogs(visibleActivityData)
        setActivityError('')
        setActivityLoading(false)
      }).catch(() => {
        setActivityError('Unable to load recent activities.')
        setActivityLoading(false)
      })
  }, [])

  let citizenComplaints = complaints.filter(
    (complaint) =>
      user &&
      user.id != null &&
      complaint != null &&
      complaint.userId != null &&
      String(complaint.userId) === String(user.id),
  )

  let userName = user?.name || 'Citizen'
  let totalComplaints = citizenComplaints.length
  let resolvedComplaints = citizenComplaints.filter(
    (complaint) => complaint.status === 'resolved',
  ).length
  let pendingComplaints = citizenComplaints.filter(
    (complaint) => complaint.status !== 'resolved',
  ).length

  return (
    <section className="citizen-dashboard">
      <header className="dashboard-header">
        <h1>Citizen Dashboard</h1>
        <p className="dashboard-greeting">Welcome back, {userName}!</p>
        <p className="dashboard-welcome">
          Track your complaints and follow their progress from one place.
        </p>
      </header>

      {loading && (
        <p className="dashboard-status" role="status">
          Loading complaints...
        </p>
      )}

      {!loading && error && (
        <p className="dashboard-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <div className="summary-grid">
            <Card title="Total Complaints" className="summary-card">
              <p className="summary-value">{totalComplaints}</p>
            </Card>

            <Card title="Pending Complaints" className="summary-card">
              <p className="summary-value">{pendingComplaints}</p>
            </Card>

            <Card title="Resolved Complaints" className="summary-card">
              <p className="summary-value">{resolvedComplaints}</p>
            </Card>
          </div>

          {totalComplaints === 0 && (
            <p className="empty-state" role="status">
              You haven't submitted any complaints yet.
            </p>
          )}
        </>
      )}

      <section className="recent-activities">
        <h2>Recent Activities</h2>

        {activityLoading && (
          <p className="dashboard-status" role="status">Loading activities...</p>
        )}

        {!activityLoading && activityError && (
          <p className="dashboard-error" role="alert">{activityError}</p>
        )}

        {!activityLoading && !activityError && activityLogs.length === 0 && (
          <p className="empty-state" role="status">No recent activities yet.</p>
        )}

        {!activityLoading && !activityError && activityLogs.length > 0 && (
          <div className="activity-list">
            {activityLogs.map((activity) => (
              <div className="activity-item" key={activity.id}>
                <h3>{activity.action}</h3>
                <p>{activity.description}</p>
                <small>{activity.date}</small>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="recent-complaints">
        <h2>Recent Complaints</h2>

        {loading && (
          <p className="dashboard-status" role="status">Loading complaints...</p>
        )}

        {!loading && error && (
          <p className="dashboard-error" role="alert">{error}</p>
        )}

        {!loading && !error && citizenComplaints.length === 0 && (
          <p className="empty-state" role="status">No complaints submitted yet.</p>
        )}

        {!loading && !error && citizenComplaints.length > 0 && (
          <div className="complaint-list">
            {citizenComplaints.map((complaint) => (
              <div className="complaint-item" key={complaint.id}>
                <h3>{complaint.title}</h3>
                  <p>Category: {complaint.category}</p>
                  
                  <p>Priority: {complaint.priority}</p>

                  <p>Status: {complaint.status}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}

export default Dashboard
