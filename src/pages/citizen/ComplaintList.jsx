import { useContext, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import api from '../../services/api.js'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import '../../css/ComplaintList.css'

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function ComplaintList() {
  let { user } = useContext(AuthContext)
  let [complaints, setComplaints] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let [searchTerm, setSearchTerm] = useState('')
  let [categoryFilter, setCategoryFilter] = useState('All Categories')
  let [statusFilter, setStatusFilter] = useState('All Statuses')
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
        setError('Unable to load complaints. Please try again later.')
        setLoading(false)
      })
  }, [])

  let handleClearFilters = () => {
    setSearchTerm('')
    setCategoryFilter('All Categories')
    setStatusFilter('All Statuses')
    setPriorityFilter('All Priorities')
  }

  let citizenComplaints = complaints.filter(
    (complaint) =>
      user &&
      complaint.userId != null &&
      String(complaint.userId) === String(user.id),
  )

  let normalizedSearch = searchTerm.trim().toLowerCase()

  let filteredComplaints = citizenComplaints.filter((complaint) => {
    let matchesTitle =
      normalizedSearch === '' ||
      String(complaint.title || '').toLowerCase().includes(normalizedSearch)

    let matchesCategory =
      categoryFilter === 'All Categories' ||
      String(complaint.category || '').trim().toLowerCase() ===
        categoryFilter.toLowerCase()

    let matchesStatus =
      statusFilter === 'All Statuses' ||
      normalizeStatus(complaint.status) === normalizeStatus(statusFilter)

    let matchesPriority =
      priorityFilter === 'All Priorities' ||
      String(complaint.priority || '').trim().toLowerCase() ===
        priorityFilter.toLowerCase()

    return matchesTitle && matchesCategory && matchesStatus && matchesPriority
  })

  return (
    <section className="complaint-list-page">
      <header className="complaint-list-header">
        <h1>My Complaints</h1>
        <p className="complaint-list-subtitle">
          View the complaints you have submitted.
        </p>
      </header>

      {loading && (
        <p className="complaint-list-status" role="status">
          Loading complaints...
        </p>
      )}

      {!loading && error && (
        <p className="complaint-list-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && citizenComplaints.length === 0 && (
        <Card className="complaint-list-empty">
          <p className="complaint-empty-message" role="status">
            You have not submitted any complaints yet.
          </p>
        </Card>
      )}

      {!loading && !error && citizenComplaints.length > 0 && (
        <div className="complaint-filters">
          <div className="filter-item">
            <Input
              label="Search by Title"
              type="search"
              name="complaintSearch"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search complaints by title"
            />
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="categoryFilter">
              Category
            </label>
            <select
              id="categoryFilter"
              className="filter-field"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="All Categories">All Categories</option>
              <option value="Roads">Roads</option>
              <option value="Water">Water</option>
              <option value="Electricity">Electricity</option>
              <option value="Garbage">Garbage</option>
              <option value="Drainage">Drainage</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="statusFilter">
              Status
            </label>
            <select
              id="statusFilter"
              className="filter-field"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All Statuses">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="priorityFilter">
              Priority
            </label>
            <select
              id="priorityFilter"
              className="filter-field"
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
            >
              <option value="All Priorities">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="filter-actions">
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && citizenComplaints.length > 0 && filteredComplaints.length === 0 && (
        <Card className="complaint-list-empty">
          <p className="complaint-empty-message" role="status">
            No complaints match your search or filters.
          </p>
        </Card>
      )}

      {!loading && !error && filteredComplaints.length > 0 && (
        <div className="complaint-list">
          {filteredComplaints.map((complaint) => (
            <Card
              key={complaint.id}
              title={complaint.title}
              className="complaint-card"
            >
              <div className="complaint-meta">
                <p className="complaint-meta-item">
                  Category: <strong>{complaint.category}</strong>
                </p>
                <p className="complaint-meta-item">
                  Priority: <strong>{complaint.priority}</strong>
                </p>
                <p className="complaint-meta-item">
                  Status: <strong>{complaint.status}</strong>
                </p>
              </div>
              <p className="complaint-description">{complaint.description}</p>
              <Link
                to={`/complaints/${complaint.id}`}
                className="complaint-view-link"
              >
                View Details
              </Link>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}

export default ComplaintList
