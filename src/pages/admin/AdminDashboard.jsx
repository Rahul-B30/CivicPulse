import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Card from '../../components/common/Card'
import api from '../../services/api.js'
import '../../css/AdminDashboard.css'

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function AdminDashboard() {
  let [complaints, setComplaints] = useState([])
  let [users, setUsers] = useState([])
  let [officers, setOfficers] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')

  useEffect(() => {
    let loadDashboardData = async () => {
      setLoading(true)
      setError('')

      try {
        let responses = await Promise.all([
          api.get('/complaints'),
          api.get('/users'),
          api.get('/officers'),
        ])

        let complaintData = Array.isArray(responses[0].data)
          ? responses[0].data
          : []
        let userData = Array.isArray(responses[1].data)
          ? responses[1].data
          : []
        let officerData = Array.isArray(responses[2].data)
          ? responses[2].data
          : []

        setComplaints(complaintData)
        setUsers(userData)
        setOfficers(officerData)
      } catch {
        setComplaints([])
        setUsers([])
        setOfficers([])
        setError(
          'Unable to load admin dashboard data. Please try again later.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  let totalComplaints = complaints.length
  let reportedComplaints = complaints.filter(
    (complaint) => normalizeStatus(complaint.status) === 'reported',
  ).length
  let inProgressComplaints = complaints.filter(
    (complaint) => normalizeStatus(complaint.status) === 'in progress',
  ).length
  let resolvedComplaints = complaints.filter(
    (complaint) => normalizeStatus(complaint.status) === 'resolved',
  ).length
  let rejectedComplaints = complaints.filter(
    (complaint) => normalizeStatus(complaint.status) === 'rejected',
  ).length
  let totalUsers = users.length
  let totalFieldOfficers = officers.length

  return (
    <DashboardLayout>
      <section className="admin-dashboard">
        <header className="admin-dashboard-header">
          <h1>Admin Dashboard</h1>
          <p className="admin-dashboard-description">
            Monitor complaints, users, and field officers across CivicPulse.
          </p>
        </header>

        {loading && (
          <p className="admin-dashboard-status" role="status">
            Loading dashboard data...
          </p>
        )}

        {!loading && error && (
          <p className="admin-dashboard-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="admin-summary-grid">
              <Card
                title={
                  <>
                    <span className="admin-stat-title-line">Total</span>
                    <span className="admin-stat-title-line">Complaints</span>
                  </>
                }
                className="admin-stat-card"
              >
                <p className="admin-stat-value">{totalComplaints}</p>
              </Card>

              <Card title="Reported Complaints" className="admin-stat-card">
                <p className="admin-stat-value">{reportedComplaints}</p>
              </Card>

              <Card
                title="In Progress Complaints"
                className="admin-stat-card"
              >
                <p className="admin-stat-value">{inProgressComplaints}</p>
              </Card>

              <Card title="Resolved Complaints" className="admin-stat-card">
                <p className="admin-stat-value">{resolvedComplaints}</p>
              </Card>

              <Card title="Rejected Complaints" className="admin-stat-card">
                <p className="admin-stat-value">{rejectedComplaints}</p>
              </Card>

              <Card
                title={
                  <>
                    <span className="admin-stat-title-line">Total</span>
                    <span className="admin-stat-title-line">Users</span>
                  </>
                }
                className="admin-stat-card"
              >
                <p className="admin-stat-value">{totalUsers}</p>
              </Card>

              <Card title="Total Field Officers" className="admin-stat-card">
                <p className="admin-stat-value">{totalFieldOfficers}</p>
              </Card>
            </div>

            <section className="admin-recent-complaints">
              <h2>Recent Complaints</h2>

              {complaints.length === 0 && (
                <p className="admin-empty-state" role="status">
                  No complaints have been reported yet.
                </p>
              )}

              {complaints.length > 0 && (
                <div className="admin-complaint-list">
                  {complaints.map((complaint, index) => (
                    <div
                      className="admin-complaint-item"
                      key={complaint.id || index}
                    >
                      <h3>{complaint.title || 'Untitled Complaint'}</h3>
                      <p>
                        <strong>Category:</strong>{' '}
                        {complaint.category || 'Not provided'}
                      </p>
                      <p>
                        <strong>Status:</strong>{' '}
                        {complaint.status || 'Not provided'}
                      </p>
                      <p>
                        <strong>Priority:</strong>{' '}
                        {complaint.priority || 'Not provided'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </DashboardLayout>
  )
}

export default AdminDashboard
