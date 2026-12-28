import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Card from '../../components/common/Card'
import AnalyticsDateFilter from '../../components/admin/AnalyticsDateFilter'
import AnalyticsCsvExport from '../../components/admin/AnalyticsCsvExport'
import ComplaintCategoryBreakdown from '../../components/charts/ComplaintCategoryBreakdown'
import ComplaintResolutionRate from '../../components/charts/ComplaintResolutionRate'
import FieldOfficerPerformance from '../../components/charts/FieldOfficerPerformance'
import MonthlyComplaintReport from '../../components/charts/MonthlyComplaintReport'
import api from '../../services/api.js'
import '../../css/AdminAnalytics.css'

function isInvalidDateRange(startDate, endDate) {
  return startDate !== '' && endDate !== '' && startDate > endDate
}

function filterComplaintsByDate(complaints, startDate, endDate) {
  let complaintList = Array.isArray(complaints) ? complaints : []

  if (startDate === '' && endDate === '') {
    return complaintList
  }

  if (isInvalidDateRange(startDate, endDate)) {
    return []
  }

  let startTime = startDate
    ? new Date(`${startDate}T00:00:00`).getTime()
    : null
  let endTime = endDate
    ? new Date(`${endDate}T23:59:59.999`).getTime()
    : null

  return complaintList.filter((complaint) => {
    if (!complaint || complaint.createdAt == null) {
      return false
    }

    let createdTime = Date.parse(String(complaint.createdAt))

    if (Number.isNaN(createdTime)) {
      return false
    }

    let afterStart = startTime === null || createdTime >= startTime
    let beforeEnd = endTime === null || createdTime <= endTime

    return afterStart && beforeEnd
  })
}

function AdminAnalytics() {
  let [complaints, setComplaints] = useState([])
  let [users, setUsers] = useState([])
  let [officers, setOfficers] = useState([])
  let [startDate, setStartDate] = useState('')
  let [endDate, setEndDate] = useState('')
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

  let handleStartDateChange = (event) => {
    setStartDate(event.target.value)
  }

  let handleEndDateChange = (event) => {
    setEndDate(event.target.value)
  }

  let handleClearDateFilters = () => {
    setStartDate('')
    setEndDate('')
  }

  let hasAnalyticsData =
    complaints.length > 0 || users.length > 0 || officers.length > 0
  let hasInvalidDateRange = isInvalidDateRange(startDate, endDate)
  let filteredComplaints = filterComplaintsByDate(
    complaints,
    startDate,
    endDate,
  )

  return (
    <DashboardLayout>
      <section className="admin-analytics-page">
        <header className="admin-analytics-header">
          <div className="admin-analytics-header-top">
            <h1>Analytics</h1>
            {!loading && !error && hasAnalyticsData && (
              <AnalyticsCsvExport
                complaints={filteredComplaints}
                disabled={
                  hasInvalidDateRange || filteredComplaints.length === 0
                }
              />
            )}
          </div>
          <p className="admin-analytics-description">
            Track complaint trends, analyze monthly reports, and monitor resolution rate and field officer performance.
          </p>
        </header>

        {loading && (
          <p className="admin-analytics-status" role="status">
            Loading analytics data...
          </p>
        )}

        {!loading && error && (
          <p className="admin-analytics-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && !hasAnalyticsData && (
          <Card className="admin-analytics-empty">
            <p className="admin-analytics-empty-message" role="status">
              No analytics data is available yet.
            </p>
          </Card>
        )}

        {!loading && !error && hasAnalyticsData && (
          <>
            <AnalyticsDateFilter
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={handleStartDateChange}
              onEndDateChange={handleEndDateChange}
              onClear={handleClearDateFilters}
            />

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

            {!hasInvalidDateRange && (
              <>
                <ComplaintCategoryBreakdown
                  complaints={filteredComplaints}
                />

                <MonthlyComplaintReport
                  complaints={filteredComplaints}
                />

                <ComplaintResolutionRate
                  complaints={filteredComplaints}
                />

                <FieldOfficerPerformance
                  complaints={filteredComplaints}
                  officers={officers}
                />
              </>
            )}
          </>
        )}
      </section>
    </DashboardLayout>
  )
}

export default AdminAnalytics
