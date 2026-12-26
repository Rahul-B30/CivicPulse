import { useEffect, useRef, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import ComplaintAssignment from '../../components/admin/ComplaintAssignment'
import ComplaintStatusPriority from '../../components/admin/ComplaintStatusPriority'
import ComplaintKanbanBoard from '../../components/admin/ComplaintKanbanBoard'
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
  let [officers, setOfficers] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let [searchTerm, setSearchTerm] = useState('')
  let [statusFilter, setStatusFilter] = useState('All Statuses')
  let [categoryFilter, setCategoryFilter] = useState('All Categories')
  let [priorityFilter, setPriorityFilter] = useState('All Priorities')
  let [viewMode, setViewMode] = useState('table')
  let [updatingComplaintIds, setUpdatingComplaintIds] = useState([])
  let [boardError, setBoardError] = useState('')
  let resolutionNotesSavedCallbackRef = useRef(null)

  useEffect(() => {
    Promise.all([api.get('/complaints'), api.get('/officers')])
      .then((responses) => {
        let complaintData = Array.isArray(responses[0].data)
          ? responses[0].data
          : []
        let officerData = Array.isArray(responses[1].data)
          ? responses[1].data
          : []

        setComplaints(complaintData)
        setOfficers(officerData)
        setError('')
        setLoading(false)
      })
      .catch(() => {
        setComplaints([])
        setOfficers([])
        setError('Unable to load complaints. Please try again later.')
        setLoading(false)
      })
  }, [])

  let handleAssignmentUpdated = (updatedComplaint) => {
    setComplaints((currentComplaints) =>
      currentComplaints.map((complaint) =>
        String(complaint.id) === String(updatedComplaint.id)
          ? { ...complaint, ...updatedComplaint }
          : complaint,
      ),
    )
  }

  let handleComplaintUpdated = (updatedComplaint) => {
    setComplaints((currentComplaints) =>
      currentComplaints.map((complaint) =>
        String(complaint.id) === String(updatedComplaint.id)
          ? { ...complaint, ...updatedComplaint }
          : complaint,
      ),
    )
  }

  let updateKanbanComplaint = (
    complaint,
    changes,
    errorMessage,
    onSuccess,
  ) => {
    if (!complaint || complaint.id == null) {
      return
    }

    let complaintId = String(complaint.id)
    let alreadyUpdating = updatingComplaintIds.some(
      (id) => String(id) === complaintId,
    )

    if (alreadyUpdating) {
      return
    }

    setUpdatingComplaintIds((currentIds) => [
      ...currentIds,
      complaint.id,
    ])
    setBoardError('')

    api
      .patch(`/complaints/${complaint.id}`, changes)
      .then((response) => {
        let updatedComplaint =
          response.data && typeof response.data === 'object'
            ? response.data
            : { ...complaint, ...changes }

        handleComplaintUpdated(updatedComplaint)

        if (onSuccess) {
          onSuccess(updatedComplaint, complaintId)
        }
      })
      .catch(() => {
        setBoardError(errorMessage)
      })
      .finally(() => {
        setUpdatingComplaintIds((currentIds) =>
          currentIds.filter((id) => String(id) !== complaintId),
        )
      })
  }

  let handleKanbanStatusChange = (complaint, newStatus) => {
    updateKanbanComplaint(
      complaint,
      { status: newStatus },
      'Unable to update complaint status. Please try again.',
    )
  }

  let handleKanbanAssignmentChange = (complaint, selectedOfficerId) => {
    updateKanbanComplaint(
      complaint,
      { assignedTo: selectedOfficerId },
      'Unable to update assignment. Please try again.',
    )
  }

  let handleKanbanPriorityChange = (complaint, newPriority) => {
    updateKanbanComplaint(
      complaint,
      { priority: newPriority },
      'Unable to update priority. Please try again.',
    )
  }

  let handleResolutionNotesSavedRegistration = (callback) => {
    resolutionNotesSavedCallbackRef.current = callback
  }

  let handleKanbanResolutionNotesChange = (complaint, newNotes) => {
    updateKanbanComplaint(
      complaint,
      { resolutionNotes: newNotes },
      'Unable to update resolution notes. Please try again.',
      (updatedComplaint, complaintId) => {
        if (resolutionNotesSavedCallbackRef.current) {
          resolutionNotesSavedCallbackRef.current(complaintId)
        }
      },
    )
  }

  let categoryOptions = ['Roads', 'Electricity', 'Garbage', 'Water', 'Drainage', 'Others']
  let priorityOptions = ['High', 'Medium', 'Low']

  let handleClearFilters = () => {
    setSearchTerm('')
    setStatusFilter('All Statuses')
    setCategoryFilter('All Categories')
    setPriorityFilter('All Priorities')
  }

  let normalizedSearch = searchTerm.trim().toLowerCase()

  let filteredComplaints = complaints.filter((complaint) => {
    let matchesSearch =
      normalizedSearch === '' ||
      String(complaint.title || '').toLowerCase().includes(normalizedSearch) ||
      String(complaint.category || '').toLowerCase().includes(normalizedSearch)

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

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority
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
                  label="Search by Title or Category"
                  type="search"
                  name="adminComplaintSearch"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search complaints by title or category"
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

            <div className="admin-complaints-view-toggle">
              <Button
                variant={viewMode === 'table' ? 'primary' : 'secondary'}
                onClick={() => setViewMode('table')}
              >
                Table View
              </Button>
              <Button
                variant={viewMode === 'board' ? 'primary' : 'secondary'}
                onClick={() => setViewMode('board')}
              >
                Board View
              </Button>
            </div>

            {filteredComplaints.length === 0 && (
              <Card className="admin-complaints-empty">
                <p className="admin-complaints-empty-message">
                  No complaints match your search or filters.
                </p>
              </Card>
            )}

            {filteredComplaints.length > 0 && viewMode === 'table' && (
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
                        <th scope="col">Assigned Officer</th>
                        <th scope="col">Status &amp; Priority</th>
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
                          <td className="admin-complaints-assignment-cell">
                            <ComplaintAssignment
                              complaint={complaint}
                              officers={officers}
                              onAssignmentUpdated={handleAssignmentUpdated}
                            />
                          </td>
                          <td>
                            <ComplaintStatusPriority
                              complaint={complaint}
                              onComplaintUpdated={handleComplaintUpdated}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {filteredComplaints.length > 0 && viewMode === 'board' && (
              <>
                {boardError && (
                  <p className="admin-complaints-error admin-complaints-board-error">
                    {boardError}
                  </p>
                )}
                <Card className="admin-complaints-board-card">
                  <ComplaintKanbanBoard
                    complaints={filteredComplaints}
                    officers={officers}
                    onStatusChange={handleKanbanStatusChange}
                    onAssignmentChange={handleKanbanAssignmentChange}
                    onPriorityChange={handleKanbanPriorityChange}
                    onResolutionNotesChange={
                      handleKanbanResolutionNotesChange
                    }
                    onResolutionNotesSaved={
                      handleResolutionNotesSavedRegistration
                    }
                    updatingComplaintIds={updatingComplaintIds}
                  />
                </Card>
              </>
            )}
          </>
        )}
      </section>
    </DashboardLayout>
  )
}

export default AdminComplaints
