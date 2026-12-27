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

  let userName = user?.name || 'Citizen'
  let totalComplaints = complaints.length
  let resolvedComplaints = complaints.filter(
    (complaint) => complaint.status === 'resolved',
  ).length
  let pendingComplaints = complaints.filter(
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

      {loading && <p className="dashboard-status">Loading complaints...</p>}

      {!loading && error && <p className="dashboard-error">{error}</p>}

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
            <p className="empty-state">
              You haven't submitted any complaints yet.
            </p>
          )}
        </>
      )}

      <section className="recent-activities">
        <h2>Recent Activities</h2>

        {activityLoading && (
          <p className="dashboard-status">Loading activities...</p>
        )}

        {!activityLoading && activityError && (
          <p className="dashboard-error">{activityError}</p>
        )}

        {!activityLoading && !activityError && activityLogs.length === 0 && (
          <p className="empty-state">No recent activities yet.</p>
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
          <p className="dashboard-status">Loading complaints...</p>
        )}

        {!loading && error && (
          <p className="dashboard-error">{error}</p>
        )}

        {!loading && !error && complaints.length === 0 && (
          <p className="empty-state">No complaints submitted yet.</p>
        )}

        {!loading && !error && complaints.length > 0 && (
          <div className="complaint-list">
            {complaints.map((complaint) => (
              <div className="complaint-item" key={complaint.id}>
                <h3>{complaint.title}</h3>
                  <p>Category: {complaint.category}</p>
                  
                  <p>
                    Priority:
                    <span className={`complaint-priority ${complaint.priority}`}>
                      {complaint.priority}
                    </span>
                  </p>

                  <p>
                    Status:
                    <span className={`complaint-status ${complaint.status}`}>
                      {complaint.status}
                    </span>
                  </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}

export default Dashboard
