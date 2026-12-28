import { useContext, useEffect, useRef, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import ComplaintAssignment from '../../components/admin/ComplaintAssignment'
import ComplaintStatusPriority from '../../components/admin/ComplaintStatusPriority'
import ComplaintKanbanBoard from '../../components/admin/ComplaintKanbanBoard'
import BulkComplaintUpdates from '../../components/admin/BulkComplaintUpdates'
import ComplaintHistoryManager from '../../components/admin/ComplaintHistoryManager'
import api from '../../services/api.js'
import {
  notifyComplaintAssigned,
  notifyComplaintStatusChanged,
} from '../../features/notifications/notificationService.js'
import '../../css/AdminComplaints.css'

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function AdminComplaints() {
  let { user } = useContext(AuthContext)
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
  let [selectedComplaintIds, setSelectedComplaintIds] = useState([])
  let [bulkMessage, setBulkMessage] = useState('')
  let [bulkMessageType, setBulkMessageType] = useState('')
  let [historyState, setHistoryState] = useState({
    historyLogs: [],
    loading: true,
    error: '',
  })
  let historyManagerRef = useRef(null)
  let resolutionNotesSavedCallbackRef = useRef(null)
  let bulkUpdateInProgressRef = useRef(false)

  let handleHistoryManagerReady = (managerOperations) => {
    historyManagerRef.current = managerOperations
  }

  let handleHistoryChange = (historySnapshot) => {
    setHistoryState(historySnapshot)
  }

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

  let notifyComplaintChanges = (
    previousComplaint,
    updatedComplaint,
    changes,
  ) => {
    let changesData =
      changes && typeof changes === 'object' ? changes : {}
    let adminActor = user != null ? user : { role: 'admin' }

    if (Object.prototype.hasOwnProperty.call(changesData, 'status')) {
      notifyComplaintStatusChanged(
        previousComplaint,
        updatedComplaint,
        adminActor,
      ).catch(() => {})
    }

    if (
      Object.prototype.hasOwnProperty.call(changesData, 'assignedTo')
    ) {
      let previousAssignedTo =
        previousComplaint?.assignedTo != null
          ? String(previousComplaint.assignedTo).trim()
          : ''
      let updatedAssignedTo =
        updatedComplaint?.assignedTo != null
          ? String(updatedComplaint.assignedTo).trim()
          : ''

      if (
        updatedAssignedTo !== '' &&
        updatedAssignedTo !== previousAssignedTo
      ) {
        notifyComplaintAssigned(updatedComplaint, adminActor).catch(
          () => {},
        )
      }
    }
  }

  let handleComplaintSelectionChange = (complaintId) => {
    if (complaintId == null) {
      return
    }

    let selectionId = String(complaintId)

    setSelectedComplaintIds((currentIds) => {
      let alreadySelected = currentIds.some(
        (id) => String(id) === selectionId,
      )

      if (alreadySelected) {
        return currentIds.filter(
          (id) => String(id) !== selectionId,
        )
      }

      return [...currentIds, selectionId]
    })
  }

  let handleTableViewClick = () => {
    setViewMode('table')
    setSelectedComplaintIds([])
    setBulkMessage('')
    setBulkMessageType('')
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
        notifyComplaintChanges(complaint, updatedComplaint, changes)

        if (onSuccess) {
          onSuccess(updatedComplaint, complaintId)
        }

        if (historyManagerRef.current) {
          historyManagerRef.current.recordComplaintUpdate(
            complaint,
            changes,
            {
              source: 'kanban-individual',
              officers: officers,
            },
          )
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

  let updateBulkComplaints = (selectedList, changes, operationLabel) => {
    if (bulkUpdateInProgressRef.current) {
      return Promise.resolve({ status: 'in-progress' })
    }

    let selectedItems = Array.isArray(selectedList) ? selectedList : []
    let uniqueComplaints = []
    let seenComplaintIds = []

    selectedItems.forEach((complaint) => {
      if (!complaint || complaint.id == null) {
        return
      }

      let complaintId = String(complaint.id)

      if (seenComplaintIds.includes(complaintId)) {
        return
      }

      seenComplaintIds.push(complaintId)
      uniqueComplaints.push(complaint)
    })

    if (uniqueComplaints.length === 0) {
      setBulkMessage(
        'Select at least one complaint before applying the bulk update.',
      )
      setBulkMessageType('error')
      return Promise.resolve({ status: 'empty-selection' })
    }

    let hasConflictingUpdate = uniqueComplaints.some((complaint) =>
      updatingComplaintIds.some(
        (id) => String(id) === String(complaint.id),
      ),
    )

    if (hasConflictingUpdate) {
      setBulkMessage(
        'Some selected complaints are already being updated. Please wait and try again.',
      )
      setBulkMessageType('error')
      return Promise.resolve({ status: 'conflict' })
    }

    let affectedIds = uniqueComplaints.map((complaint) => complaint.id)

    bulkUpdateInProgressRef.current = true
    setUpdatingComplaintIds((currentIds) => {
      let nextIds = [...currentIds]

      affectedIds.forEach((id) => {
        if (
          !nextIds.some((existingId) => String(existingId) === String(id))
        ) {
          nextIds.push(id)
        }
      })

      return nextIds
    })
    setBoardError('')
    setBulkMessage(
      `Updating ${operationLabel} for ${uniqueComplaints.length} selected ${
        uniqueComplaints.length === 1 ? 'complaint' : 'complaints'
      }...`,
    )
    setBulkMessageType('info')

    let updateRequests = uniqueComplaints.map((complaint) =>
      api.patch(`/complaints/${complaint.id}`, changes),
    )

    let bulkUpdatePromise = Promise.allSettled(updateRequests)
      .then((results) => {
        let successfulIds = []
        let failedIds = []

        results.forEach((result, index) => {
          let complaint = uniqueComplaints[index]
          let complaintId = String(complaint.id)

          if (result.status === 'fulfilled') {
            let responseData = result.value ? result.value.data : null
            let isValidResponse =
              responseData &&
              typeof responseData === 'object' &&
              !Array.isArray(responseData) &&
              responseData.id != null &&
              String(responseData.id) === complaintId
            let updatedComplaint = isValidResponse
              ? responseData
              : { ...complaint, ...changes }

            handleComplaintUpdated(updatedComplaint)
            notifyComplaintChanges(complaint, updatedComplaint, changes)

            if (historyManagerRef.current) {
              historyManagerRef.current.recordComplaintUpdate(
                complaint,
                changes,
                {
                  source: 'kanban-bulk',
                  officers: officers,
                },
              )
            }

            successfulIds.push(complaintId)
            return
          }

          failedIds.push(complaintId)
        })

        if (successfulIds.length > 0) {
          setSelectedComplaintIds((currentIds) =>
            currentIds.filter(
              (id) => !successfulIds.includes(String(id)),
            ),
          )
        }

        let complaintWordForSuccess =
          successfulIds.length === 1 ? 'complaint' : 'complaints'
        let complaintWordForFailure =
          failedIds.length === 1 ? 'complaint' : 'complaints'

        if (failedIds.length === 0) {
          setBulkMessage(
            `Updated ${operationLabel} for ${successfulIds.length} selected ${complaintWordForSuccess}.`,
          )
          setBulkMessageType('success')
        } else if (successfulIds.length > 0) {
          setBulkMessage(
            `Updated ${operationLabel} for ${successfulIds.length} ${complaintWordForSuccess}, but ${failedIds.length} ${complaintWordForFailure} could not be updated. Failed selections were kept for retry.`,
          )
          setBulkMessageType('partial')
        } else {
          setBulkMessage(
            `Unable to update ${operationLabel} for the selected ${complaintWordForFailure}. Please try again.`,
          )
          setBulkMessageType('error')
        }

        let resultStatus = 'error'

        if (failedIds.length === 0) {
          resultStatus = 'success'
        } else if (successfulIds.length > 0) {
          resultStatus = 'partial'
        }

        return {
          status: resultStatus,
          successfulIds,
          failedIds,
        }
      })
      .finally(() => {
        bulkUpdateInProgressRef.current = false
        setUpdatingComplaintIds((currentIds) =>
          currentIds.filter(
            (id) =>
              !affectedIds.some(
                (affectedId) => String(affectedId) === String(id),
              ),
          ),
        )
      })

    return bulkUpdatePromise
  }

  let handleBulkStatusChange = (selectedList, newStatus) => {
    let allowedStatuses = [
      'reported',
      'in progress',
      'resolved',
      'rejected',
    ]

    if (!newStatus || !allowedStatuses.includes(newStatus)) {
      setBulkMessage(
        'Select a status before applying the bulk update.',
      )
      setBulkMessageType('error')
      return Promise.resolve({ status: 'missing-value' })
    }

    return updateBulkComplaints(
      selectedList,
      { status: newStatus },
      'status',
    )
  }

  let handleBulkPriorityChange = (selectedList, newPriority) => {
    let allowedPriorities = ['high', 'medium', 'low']

    if (!newPriority || !allowedPriorities.includes(newPriority)) {
      setBulkMessage(
        'Select a priority before applying the bulk update.',
      )
      setBulkMessageType('error')
      return Promise.resolve({ status: 'missing-value' })
    }

    return updateBulkComplaints(
      selectedList,
      { priority: newPriority },
      'priority',
    )
  }

  let handleBulkAssignmentChange = (
    selectedList,
    selectedOfficerId,
  ) => {
    if (selectedOfficerId === undefined) {
      setBulkMessage(
        'Select an officer option before applying the bulk update.',
      )
      setBulkMessageType('error')
      return Promise.resolve({ status: 'missing-value' })
    }

    if (selectedOfficerId !== null) {
      let selectedOfficerExists = officers.some(
        (officer) =>
          String(officer.id) === String(selectedOfficerId),
      )

      if (!selectedOfficerExists) {
        setBulkMessage(
          'Select a valid officer before applying the bulk update.',
        )
        setBulkMessageType('error')
        return Promise.resolve({ status: 'missing-value' })
      }
    }

    return updateBulkComplaints(
      selectedList,
      { assignedTo: selectedOfficerId },
      'officer assignment',
    )
  }

  let categoryOptions = ['Roads', 'Electricity', 'Garbage', 'Water', 'Drainage', 'Others']
  let priorityOptions = ['High', 'Medium', 'Low']

  let handleSearchChange = (event) => {
    setSearchTerm(event.target.value)
    setSelectedComplaintIds([])
  }

  let handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value)
    setSelectedComplaintIds([])
  }

  let handleCategoryFilterChange = (event) => {
    setCategoryFilter(event.target.value)
    setSelectedComplaintIds([])
  }

  let handlePriorityFilterChange = (event) => {
    setPriorityFilter(event.target.value)
    setSelectedComplaintIds([])
  }

  let handleClearFilters = () => {
    setSearchTerm('')
    setStatusFilter('All Statuses')
    setCategoryFilter('All Categories')
    setPriorityFilter('All Priorities')
    setSelectedComplaintIds([])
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

  let selectedComplaints = filteredComplaints.filter((complaint) =>
    selectedComplaintIds.some(
      (id) => String(id) === String(complaint.id),
    ),
  )

  return (
    <DashboardLayout>
      <section className="admin-complaints-page">
        <header className="admin-complaints-header">
          <h1>Complaint Management</h1>
          <p className="admin-complaints-subtitle">
            Review and search all complaints submitted across CivicPulse.
          </p>
        </header>

        <ComplaintHistoryManager
          onManagerReady={handleHistoryManagerReady}
          onHistoryChange={handleHistoryChange}
        />

        {loading && (
          <p className="admin-complaints-status" role="status">
            Loading complaints...
          </p>
        )}

        {!loading && error && (
          <p className="admin-complaints-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && complaints.length === 0 && (
          <Card className="admin-complaints-empty">
            <p className="admin-complaints-empty-message" role="status">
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
                  onChange={handleSearchChange}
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
                  onChange={handleStatusFilterChange}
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
                  onChange={handleCategoryFilterChange}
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
                  onChange={handlePriorityFilterChange}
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
                onClick={handleTableViewClick}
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
                <p className="admin-complaints-empty-message" role="status">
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
                  <p
                    className="admin-complaints-error admin-complaints-board-error"
                    role="alert"
                  >
                    {boardError}
                  </p>
                )}
                <BulkComplaintUpdates
                  selectedComplaints={selectedComplaints}
                  officers={officers}
                  onBulkStatusChange={handleBulkStatusChange}
                  onBulkPriorityChange={handleBulkPriorityChange}
                  onBulkAssignmentChange={handleBulkAssignmentChange}
                  isUpdating={updatingComplaintIds.length > 0}
                  message={bulkMessage}
                  messageType={bulkMessageType}
                />
                <Card className="admin-complaints-board-card">
                  <ComplaintKanbanBoard
                    complaints={filteredComplaints}
                    officers={officers}
                    selectedComplaintIds={selectedComplaintIds}
                    onComplaintSelectionChange={
                      handleComplaintSelectionChange
                    }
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
                    historyLogs={historyState.historyLogs}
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
