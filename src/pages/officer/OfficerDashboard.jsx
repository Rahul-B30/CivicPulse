import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Card from '../../components/common/Card'
import api from '../../services/api.js'
import '../../css/OfficerDashboard.css'

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function OfficerDashboard() {
  let { user } = useContext(AuthContext)
  let [complaints, setComplaints] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/complaints')
      .then((response) => {
        let complaintData = Array.isArray(response.data)
          ? response.data
          : []

        setComplaints(complaintData)
        setError('')
        setLoading(false)
      })
      .catch(() => {
        setComplaints([])
        setError(
          'Unable to load assigned complaints. Please try again later.',
        )
        setLoading(false)
      })
  }, [])

  let officerId = user?.id != null ? String(user.id) : ''
  let assignedComplaints =
    officerId === ''
      ? []
      : complaints.filter(
          (complaint) =>
            complaint != null &&
            complaint.assignedTo != null &&
            String(complaint.assignedTo) === officerId,
        )
  let totalAssignedComplaints = assignedComplaints.length
  let reportedComplaints = assignedComplaints.filter(
    (complaint) => normalizeStatus(complaint.status) === 'reported',
  ).length
  let inProgressComplaints = assignedComplaints.filter(
    (complaint) => normalizeStatus(complaint.status) === 'in progress',
  ).length
  let resolvedComplaints = assignedComplaints.filter(
    (complaint) => normalizeStatus(complaint.status) === 'resolved',
  ).length
  let rejectedComplaints = assignedComplaints.filter(
    (complaint) => normalizeStatus(complaint.status) === 'rejected',
  ).length

  return (
    <DashboardLayout>
      <section className="officer-dashboard">
        <header className="officer-dashboard-header">
          <h1>Field Officer Dashboard</h1>
          <p className="officer-dashboard-description">
            Review your assigned complaint overview.
          </p>
        </header>

        {loading && (
          <p className="officer-dashboard-status" role="status">
            Loading assigned complaints...
          </p>
        )}

        {!loading && error && (
          <p className="officer-dashboard-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="officer-summary-grid">
              <Card
                title="Total Assigned Complaints"
                className="officer-stat-card"
              >
                <p className="officer-stat-value">
                  {totalAssignedComplaints}
                </p>
              </Card>

              <Card title="Reported" className="officer-stat-card">
                <p className="officer-stat-value">
                  {reportedComplaints}
                </p>
              </Card>

              <Card title="In Progress" className="officer-stat-card">
                <p className="officer-stat-value">
                  {inProgressComplaints}
                </p>
              </Card>

              <Card title="Resolved" className="officer-stat-card">
                <p className="officer-stat-value">
                  {resolvedComplaints}
                </p>
              </Card>

              <Card title="Rejected" className="officer-stat-card">
                <p className="officer-stat-value">
                  {rejectedComplaints}
                </p>
              </Card>
            </div>

            {totalAssignedComplaints === 0 && (
              <p className="officer-empty-state" role="status">
                No complaints are currently assigned to you.
              </p>
            )}
          </>
        )}
      </section>
    </DashboardLayout>
  )
}

export default OfficerDashboard
