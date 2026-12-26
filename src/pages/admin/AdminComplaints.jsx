import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import api from '../../services/api.js'
import '../../css/AdminComplaints.css'

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function AdminComplaints() {
  let [complaints, setComplaints] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let [searchTerm, setSearchTerm] = useState('')
  let [statusFilter, setStatusFilter] = useState('All Statuses')
  let [categoryFilter, setCategoryFilter] = useState('All Categories')
  let [priorityFilter, setPriorityFilter] = useState('All Priorities')

  useEffect(() => {
    api
      .get('/complaints')
      .then((response) => {
        let complaintData = Array.isArray(response.data) ? response.data : []
        setComplaints(complaintData)
        setError('')
        setLoading(false)
      })
      .catch(() => {
        setComplaints([])
        setError('Unable to load complaints. Please try again later.')
        setLoading(false)
      })
  }, [])

  let categoryOptions = Array.from(
    new Set(
      complaints
        .map((complaint) => String(complaint.category || '').trim())
        .filter((category) => category !== ''),
    ),
  ).sort((first, second) => first.localeCompare(second))

  let priorityOptions = Array.from(
    new Set(
      complaints
        .map((complaint) => String(complaint.priority || '').trim())
        .filter((priority) => priority !== ''),
    ),
  ).sort((first, second) => first.localeCompare(second))

  let handleClearFilters = () => {
    setSearchTerm('')
    setStatusFilter('All Statuses')
    setCategoryFilter('All Categories')
    setPriorityFilter('All Priorities')
  }

  let normalizedSearch = searchTerm.trim().toLowerCase()

  let filteredComplaints = complaints.filter((complaint) => {
    let matchesTitle =
      normalizedSearch === '' ||
      String(complaint.title || '').toLowerCase().includes(normalizedSearch)

    let matchesStatus =
      statusFilter === 'All Statuses' ||
      normalizeStatus(complaint.status) === normalizeStatus(statusFilter)

    let matchesCategory =
      categoryFilter === 'All Categories' ||
      String(complaint.category || '').trim().toLowerCase() ===
        categoryFilter.trim().toLowerCase()

    let matchesPriority =
      priorityFilter === 'All Priorities' ||
      String(complaint.priority || '').trim().toLowerCase() ===
        priorityFilter.trim().toLowerCase()

    return matchesTitle && matchesStatus && matchesCategory && matchesPriority
  })

  return (
    <DashboardLayout>
      <section className="admin-complaints-page">
        <header className="admin-complaints-header">
          <h1>Complaint Management</h1>
          <p className="admin-complaints-subtitle">
            Review and search all complaints submitted across CivicPulse.
          </p>
        </header>

        {loading && (
          <p className="admin-complaints-status">Loading complaints...</p>
        )}

        {!loading && error && (
          <p className="admin-complaints-error">{error}</p>
        )}

        {!loading && !error && complaints.length === 0 && (
          <Card className="admin-complaints-empty">
            <p className="admin-complaints-empty-message">
              No complaints have been reported yet.
            </p>
          </Card>
        )}

        {!loading && !error && complaints.length > 0 && (
          <>
            <div className="admin-complaints-filters">
              <div className="admin-complaints-filter-item">
                <Input
                  label="Search by Title"
                  type="search"
                  name="adminComplaintSearch"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search complaints by title"
                />
              </div>

              <div className="admin-complaints-filter-group">
                <label
                  className="admin-complaints-filter-label"
                  htmlFor="adminStatusFilter"
                >
                  Status
                </label>
                <select
                  id="adminStatusFilter"
                  className="admin-complaints-filter-field"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="All Statuses">All Statuses</option>
                  <option value="Reported">Reported</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="admin-complaints-filter-group">
                <label
                  className="admin-complaints-filter-label"
                  htmlFor="adminCategoryFilter"
                >
                  Category
                </label>
                <select
                  id="adminCategoryFilter"
                  className="admin-complaints-filter-field"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  <option value="All Categories">All Categories</option>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-complaints-filter-group">
                <label
                  className="admin-complaints-filter-label"
                  htmlFor="adminPriorityFilter"
                >
                  Priority
                </label>
                <select
                  id="adminPriorityFilter"
                  className="admin-complaints-filter-field"
                  value={priorityFilter}
                  onChange={(event) => setPriorityFilter(event.target.value)}
                >
                  <option value="All Priorities">All Priorities</option>
                  {priorityOptions.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-complaints-filter-actions">
                <Button variant="secondary" onClick={handleClearFilters}>
                  Clear Filters
                </Button>
              </div>
            </div>

            {filteredComplaints.length === 0 && (
              <Card className="admin-complaints-empty">
                <p className="admin-complaints-empty-message">
                  No complaints match your search or filters.
                </p>
              </Card>
            )}

            {filteredComplaints.length > 0 && (
              <Card className="admin-complaints-table-card">
                <div className="admin-complaints-table-wrapper">
                  <table className="admin-complaints-table">
                    <thead>
                      <tr>
                        <th scope="col">Complaint ID</th>
                        <th scope="col">Title</th>
                        <th scope="col">Category</th>
                        <th scope="col">Priority</th>
                        <th scope="col">Status</th>
                        <th scope="col">Location</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredComplaints.map((complaint, index) => (
                        <tr key={complaint.id || index}>
                          <td>{complaint.id || 'Not provided'}</td>
                          <td>{complaint.title || 'Untitled Complaint'}</td>
                          <td>{complaint.category || 'Not provided'}</td>
                          <td>{complaint.priority || 'Not provided'}</td>
                          <td>{complaint.status || 'Not provided'}</td>
                          <td>{complaint.location || 'Not provided'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </>
        )}
      </section>
    </DashboardLayout>
  )
}

export default AdminComplaints
