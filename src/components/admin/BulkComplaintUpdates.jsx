import { useState } from 'react'
import Button from '../common/Button'
import '../../css/BulkComplaintUpdates.css'

let statusOptions = [
  {
    value: 'reported',
    label: 'Reported',
  },
  {
    value: 'in progress',
    label: 'In Progress',
  },
  {
    value: 'resolved',
    label: 'Resolved',
  },
  {
    value: 'rejected',
    label: 'Rejected',
  },
]

let priorityOptions = [
  {
    value: 'high',
    label: 'High',
  },
  {
    value: 'medium',
    label: 'Medium',
  },
  {
    value: 'low',
    label: 'Low',
  },
]

let unassignedOfficerValue = 'unassigned'

function BulkComplaintUpdates({
  selectedComplaints,
  officers,
  onBulkStatusChange,
  onBulkPriorityChange,
  onBulkAssignmentChange,
  isUpdating,
  message,
  messageType,
}) {
  let [selectedStatus, setSelectedStatus] = useState('')
  let [selectedPriority, setSelectedPriority] = useState('')
  let [selectedOfficerValue, setSelectedOfficerValue] = useState('')

  let selectedComplaintList = Array.isArray(selectedComplaints)
    ? selectedComplaints
    : []
  let officerList = Array.isArray(officers) ? officers : []
  let hasSelectedComplaints = selectedComplaintList.length > 0
  let updateInProgress = Boolean(isUpdating)

  let handleStatusChange = (event) => {
    setSelectedStatus(event.target.value)
  }

  let handlePriorityChange = (event) => {
    setSelectedPriority(event.target.value)
  }

  let handleOfficerChange = (event) => {
    setSelectedOfficerValue(event.target.value)
  }

  let resetSelectionAfterUpdate = (updatePromise, resetSelection) => {
    Promise.resolve(updatePromise).finally(() => {
      resetSelection()
    })
  }

  let handleStatusSubmit = (event) => {
    event.preventDefault()

    if (!hasSelectedComplaints || updateInProgress || !selectedStatus) {
      return
    }

    if (onBulkStatusChange) {
      let updatePromise = onBulkStatusChange(
        selectedComplaintList,
        selectedStatus,
      )
      resetSelectionAfterUpdate(updatePromise, () => {
        setSelectedStatus('')
      })
    }
  }

  let handlePrioritySubmit = (event) => {
    event.preventDefault()

    if (
      !hasSelectedComplaints ||
      updateInProgress ||
      !selectedPriority
    ) {
      return
    }

    if (onBulkPriorityChange) {
      let updatePromise = onBulkPriorityChange(
        selectedComplaintList,
        selectedPriority,
      )
      resetSelectionAfterUpdate(updatePromise, () => {
        setSelectedPriority('')
      })
    }
  }

  let handleAssignmentSubmit = (event) => {
    event.preventDefault()

    if (
      !hasSelectedComplaints ||
      updateInProgress ||
      !selectedOfficerValue
    ) {
      return
    }

    let selectedOfficerId = null

    if (selectedOfficerValue !== unassignedOfficerValue) {
      let selectedOfficer = officerList.find(
        (officer) =>
          String(officer?.id) === selectedOfficerValue,
      )

      if (!selectedOfficer) {
        return
      }

      selectedOfficerId = selectedOfficer.id
    }

    if (onBulkAssignmentChange) {
      let updatePromise = onBulkAssignmentChange(
        selectedComplaintList,
        selectedOfficerId,
      )
      resetSelectionAfterUpdate(updatePromise, () => {
        setSelectedOfficerValue('')
      })
    }
  }

  let messageClassName = 'bulk-complaint-updates-message'

  if (messageType) {
    messageClassName = `${messageClassName} bulk-complaint-updates-message-${messageType}`
  }

  return (
    <section
      className="bulk-complaint-updates"
      aria-label="Bulk Complaint Updates"
    >
      <header className="bulk-complaint-updates-header">
        <h2 className="bulk-complaint-updates-title">Bulk Updates</h2>
        <p className="bulk-complaint-updates-count">
          Selected complaints: {selectedComplaintList.length}
        </p>
      </header>

      {message && (
        <p
          className={messageClassName}
          role={
            messageType === 'error' || messageType === 'partial'
              ? 'alert'
              : 'status'
          }
        >
          {message}
        </p>
      )}

      <div className="bulk-complaint-updates-controls">
        <form
          className="bulk-complaint-updates-control"
          onSubmit={handleStatusSubmit}
        >
          <label
            className="bulk-complaint-updates-label"
            htmlFor="bulkComplaintStatus"
          >
            Bulk Status
          </label>
          <select
            id="bulkComplaintStatus"
            className="bulk-complaint-updates-select"
            value={selectedStatus}
            onChange={handleStatusChange}
            disabled={updateInProgress}
          >
            <option value="" disabled>
              Select Status
            </option>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            disabled={
              !hasSelectedComplaints ||
              updateInProgress ||
              !selectedStatus
            }
          >
            Apply Status
          </Button>
        </form>

        <form
          className="bulk-complaint-updates-control"
          onSubmit={handlePrioritySubmit}
        >
          <label
            className="bulk-complaint-updates-label"
            htmlFor="bulkComplaintPriority"
          >
            Bulk Priority
          </label>
          <select
            id="bulkComplaintPriority"
            className="bulk-complaint-updates-select"
            value={selectedPriority}
            onChange={handlePriorityChange}
            disabled={updateInProgress}
          >
            <option value="" disabled>
              Select Priority
            </option>
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            disabled={
              !hasSelectedComplaints ||
              updateInProgress ||
              !selectedPriority
            }
          >
            Apply Priority
          </Button>
        </form>

        <form
          className="bulk-complaint-updates-control"
          onSubmit={handleAssignmentSubmit}
        >
          <label
            className="bulk-complaint-updates-label"
            htmlFor="bulkComplaintOfficer"
          >
            Bulk Officer Assignment
          </label>
          <select
            id="bulkComplaintOfficer"
            className="bulk-complaint-updates-select"
            value={selectedOfficerValue}
            onChange={handleOfficerChange}
            disabled={updateInProgress}
          >
            <option value="" disabled>
              Select Officer
            </option>
            <option value={unassignedOfficerValue}>Unassigned</option>
            {officerList.map((officer) => (
              <option key={officer.id} value={String(officer.id)}>
                {officer.name}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            disabled={
              !hasSelectedComplaints ||
              updateInProgress ||
              !selectedOfficerValue
            }
          >
            Apply Assignment
          </Button>
        </form>
      </div>
    </section>
  )
}

export default BulkComplaintUpdates
