import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Card from '../../components/common/Card'
import ComplaintCategoryBreakdown from '../../components/charts/ComplaintCategoryBreakdown'
import api from '../../services/api.js'
import '../../css/AdminAnalytics.css'

function AdminAnalytics() {
  let [complaints, setComplaints] = useState([])
  let [users, setUsers] = useState([])
  let [officers, setOfficers] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')

  useEffect(() => {
    let loadAnalyticsData = async () => {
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
          'Unable to load analytics data. Please try again later.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadAnalyticsData()
  }, [])

  let hasAnalyticsData =
    complaints.length > 0 || users.length > 0 || officers.length > 0

  return (
    <DashboardLayout>
      <section className="admin-analytics-page">
        <header className="admin-analytics-header">
          <h1>Admin Analytics</h1>
          <p className="admin-analytics-description">
            Review CivicPulse complaint, user, and field officer data sources.
          </p>
        </header>

        {loading && (
          <p className="admin-analytics-status">Loading analytics data...</p>
        )}

        {!loading && error && (
          <p className="admin-analytics-error">{error}</p>
        )}

        {!loading && !error && !hasAnalyticsData && (
          <Card className="admin-analytics-empty">
            <p className="admin-analytics-empty-message">
              No analytics data is available yet.
            </p>
          </Card>
        )}

        {!loading && !error && hasAnalyticsData && (
          <>
            <section className="admin-analytics-sources">
              <h2>Data Sources</h2>
              <div className="admin-analytics-source-grid">
                <Card title="Complaints" className="admin-analytics-source-card">
                  <p className="admin-analytics-source-count">
                    {complaints.length}
                  </p>
                </Card>

                <Card title="Users" className="admin-analytics-source-card">
                  <p className="admin-analytics-source-count">
                    {users.length}
                  </p>
                </Card>

                <Card
                  title="Field Officers"
                  className="admin-analytics-source-card"
                >
                  <p className="admin-analytics-source-count">
                    {officers.length}
                  </p>
                </Card>
              </div>
            </section>

            <ComplaintCategoryBreakdown complaints={complaints} />
          </>
        )}
      </section>
    </DashboardLayout>
  )
}

export default AdminAnalytics
