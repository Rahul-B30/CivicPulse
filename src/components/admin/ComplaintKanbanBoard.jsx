import { useEffect, useState } from 'react'
import Button from '../common/Button'
import ComplaintHistory from './ComplaintHistory'
import '../../css/ComplaintKanbanBoard.css'

let statusColumns = [
  {
    value: 'reported',
    label: 'Reported',
    slug: 'reported',
    emptyMessage: 'No reported complaints.',
  },
  {
    value: 'in progress',
    label: 'In Progress',
    slug: 'in-progress',
    emptyMessage: 'No complaints in progress.',
  },
  {
    value: 'resolved',
    label: 'Resolved',
    slug: 'resolved',
    emptyMessage: 'No resolved complaints.',
  },
  {
    value: 'rejected',
    label: 'Rejected',
    slug: 'rejected',
    emptyMessage: 'No rejected complaints.',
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

function normalizeValue(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function getKnownStatus(value) {
  let normalizedStatus = normalizeValue(value)
  let hasKnownStatus = statusColumns.some(
    (column) => column.value === normalizedStatus,
  )

  return hasKnownStatus ? normalizedStatus : 'reported'
}

function isKnownPriority(value) {
  return priorityOptions.some((option) => option.value === value)
}

function getKnownPriority(value) {
  let normalizedPriority = normalizeValue(value)

  return isKnownPriority(normalizedPriority) ? normalizedPriority : ''
}

function ComplaintPriorityControl({
  complaint,
  complaintKey,
  updating,
  onPriorityChange,
}) {
  let currentPriority = getKnownPriority(complaint?.priority)
  let [selectedPriority, setSelectedPriority] = useState(currentPriority)

  let handlePrioritySelectChange = (event) => {
    setSelectedPriority(event.target.value)
  }

  let handlePrioritySubmit = (event) => {
    event.preventDefault()

    if (!complaint || updating) {
      return
    }

    if (!isKnownPriority(selectedPriority)) {
      return
    }

    if (onPriorityChange) {
      onPriorityChange(complaint, selectedPriority)
    }
  }

  let prioritySelectId = `complaint-kanban-priority-${complaintKey}`

  return (
    <form
      className="complaint-kanban-card-priority"
      onSubmit={handlePrioritySubmit}
    >
      <label
        className="complaint-kanban-card-priority-label"
        htmlFor={prioritySelectId}
      >
        Priority
      </label>
      <select
        id={prioritySelectId}
        className="complaint-kanban-card-priority-select"
        value={selectedPriority}
        onChange={handlePrioritySelectChange}
        disabled={updating}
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
          updating ||
          !selectedPriority ||
          selectedPriority === currentPriority
        }
      >
        Save Priority
      </Button>
    </form>
  )
}

function ComplaintKanbanBoard({
  complaints,
  officers,
  selectedComplaintIds,
  onComplaintSelectionChange,
  onStatusChange,
  onAssignmentChange,
  onPriorityChange,
  onResolutionNotesChange,
  onResolutionNotesSaved,
  updatingComplaintIds,
  historyLogs,
}) {
  let [draggedComplaint, setDraggedComplaint] = useState(null)
  let [dragOverStatus, setDragOverStatus] = useState('')
  let [officerSelections, setOfficerSelections] = useState({})
  let [resolutionNotesDrafts, setResolutionNotesDrafts] = useState({})

  useEffect(() => {
    if (!onResolutionNotesSaved) {
      return
    }

    onResolutionNotesSaved((complaintId) => {
      let complaintKey = String(complaintId)

      setResolutionNotesDrafts((currentDrafts) => {
        if (currentDrafts[complaintKey] == null) {
          return currentDrafts
        }

        let nextDrafts = { ...currentDrafts }
        delete nextDrafts[complaintKey]
        return nextDrafts
      })
    })
  }, [onResolutionNotesSaved])

  let complaintList = Array.isArray(complaints) ? complaints : []
  let officerList = Array.isArray(officers) ? officers : []
  let selectedIdList = Array.isArray(selectedComplaintIds)
    ? selectedComplaintIds
    : []

  let selectedComplaintCount = complaintList.filter((complaint) =>
    selectedIdList.some(
      (id) => String(id) === String(complaint?.id),
    ),
  ).length

  let groupedComplaints = {}

  statusColumns.forEach((column) => {
    groupedComplaints[column.value] = []
  })

  complaintList.forEach((complaint) => {
    let complaintStatus = getKnownStatus(complaint?.status)
    groupedComplaints[complaintStatus].push(complaint)
  })

  let isComplaintUpdating = (complaintId) => {
    if (!Array.isArray(updatingComplaintIds)) {
      return false
    }

    return updatingComplaintIds.some(
      (id) => String(id) === String(complaintId),
    )
  }

  let findComplaintById = (complaintId) => {
    return complaintList.find(
      (complaint) => String(complaint?.id) === String(complaintId),
    )
  }

  let getAssignedOfficer = (complaint) => {
    if (!complaint || complaint.assignedTo == null || complaint.assignedTo === '') {
      return null
    }

    let assignedOfficer = officerList.find(
      (officer) => String(officer?.id) === String(complaint.assignedTo),
    )

    return assignedOfficer || null
  }

  let handleComplaintSelectionChange = (complaint) => {
    if (
      !complaint ||
      complaint.id == null ||
      isComplaintUpdating(complaint.id)
    ) {
      return
    }

    if (onComplaintSelectionChange) {
      onComplaintSelectionChange(complaint.id)
    }
  }

  let handleCardDragStart = (event, complaint) => {
    if (isComplaintUpdating(complaint?.id)) {
      event.preventDefault()
      return
    }

    setDraggedComplaint(complaint)
    setDragOverStatus('')

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', String(complaint?.id || ''))
    }
  }

  let handleCardDragEnd = () => {
    setDraggedComplaint(null)
    setDragOverStatus('')
  }

  let handleColumnDragOver = (event, targetStatus) => {
    if (!draggedComplaint || isComplaintUpdating(draggedComplaint.id)) {
      return
    }

    event.preventDefault()

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move'
    }

    setDragOverStatus(targetStatus)
  }

  let handleColumnDrop = (event, targetStatus) => {
    event.preventDefault()

    let transferredId = event.dataTransfer
      ? event.dataTransfer.getData('text/plain')
      : ''
    let droppedComplaint =
      draggedComplaint ||
      (transferredId ? findComplaintById(transferredId) : null)

    setDraggedComplaint(null)
    setDragOverStatus('')

    if (!droppedComplaint || isComplaintUpdating(droppedComplaint.id)) {
      return
    }

    let currentStatus = getKnownStatus(droppedComplaint.status)

    if (currentStatus === targetStatus) {
      return
    }

    if (onStatusChange) {
      onStatusChange(droppedComplaint, targetStatus)
    }
  }

  let handleAssignmentSelectChange = (complaintKey, event) => {
    setOfficerSelections((currentSelections) => ({
      ...currentSelections,
      [complaintKey]: event.target.value,
    }))
  }

  let handleAssignmentSubmit = (
    event,
    complaint,
    selectedOfficerValue,
  ) => {
    event.preventDefault()

    if (!complaint || isComplaintUpdating(complaint.id)) {
      return
    }

    let selectedOfficer = officerList.find(
      (officer) => String(officer?.id) === selectedOfficerValue,
    )
    let selectedOfficerId = null

    if (selectedOfficerValue !== '') {
      if (!selectedOfficer) {
        return
      }

      selectedOfficerId = selectedOfficer.id
    }

    if (onAssignmentChange) {
      onAssignmentChange(complaint, selectedOfficerId)
    }
  }

  let handleResolutionNotesInputChange = (
    complaintKey,
    savedNotes,
    event,
  ) => {
    setResolutionNotesDrafts((currentDrafts) => ({
      ...currentDrafts,
      [complaintKey]: {
        sourceNotes: savedNotes,
        value: event.target.value,
      },
    }))
  }

  let handleResolutionNotesSubmit = (
    event,
    complaint,
    newNotes,
    canSaveNotes,
  ) => {
    event.preventDefault()

    if (!complaint || isComplaintUpdating(complaint.id)) {
      return
    }

    if (!canSaveNotes) {
      return
    }

    if (onResolutionNotesChange) {
      onResolutionNotesChange(complaint, newNotes)
    }
  }

  return (
    <section className="complaint-kanban-board" aria-label="Complaint Kanban Board">
      <header className="complaint-kanban-board-header">
        <p
          className="complaint-kanban-board-selected-count"
          aria-live="polite"
          aria-atomic="true"
        >
          Selected complaints: {selectedComplaintCount}
        </p>
      </header>

      {statusColumns.map((column) => {
        let columnComplaints = groupedComplaints[column.value]
        let columnClassName = `complaint-kanban-column complaint-kanban-column-${column.slug}`

        if (dragOverStatus === column.value) {
          columnClassName = `${columnClassName} is-drag-over`
        }

        return (
          <div
            key={column.value}
            className={columnClassName}
            onDragOver={(event) => handleColumnDragOver(event, column.value)}
            onDrop={(event) => handleColumnDrop(event, column.value)}
          >
            <header className="complaint-kanban-column-header">
              <h2 className="complaint-kanban-column-title">{column.label}</h2>
              <span className="complaint-kanban-column-count">
                {columnComplaints.length}
              </span>
            </header>

            <div className="complaint-kanban-column-list">
              {columnComplaints.length === 0 && (
                <p className="complaint-kanban-empty">{column.emptyMessage}</p>
              )}

              {columnComplaints.map((complaint, index) => {
                let updating = isComplaintUpdating(complaint?.id)
                let isSelected =
                  complaint?.id != null &&
                  selectedIdList.some(
                    (id) => String(id) === String(complaint.id),
                  )
                let hasAssignedOfficer =
                  complaint?.assignedTo != null && complaint?.assignedTo !== ''
                let assignedOfficer = getAssignedOfficer(complaint)
                let currentAssignmentLabel = 'Unassigned'

                if (hasAssignedOfficer) {
                  currentAssignmentLabel = assignedOfficer
                    ? assignedOfficer.name || 'Unknown Officer'
                    : 'Unknown Officer'
                }

                let currentAssignedValue = hasAssignedOfficer
                  ? String(complaint.assignedTo)
                  : ''
                let unknownAssignedValue =
                  hasAssignedOfficer && !assignedOfficer
                    ? String(complaint.assignedTo)
                    : ''
                let complaintKey = String(
                  complaint?.id ?? `${column.slug}-${index}`,
                )
                let savedResolutionNotes =
                  complaint?.resolutionNotes != null
                    ? String(complaint.resolutionNotes)
                    : ''
                let notesDraft = resolutionNotesDrafts[complaintKey]
                let hasNotesDraft =
                  notesDraft != null &&
                  notesDraft.sourceNotes === savedResolutionNotes
                let notesValue = hasNotesDraft ? notesDraft.value : ''
                let canSaveNotes =
                  hasNotesDraft && notesValue !== savedResolutionNotes
                let hasSavedNotes = savedResolutionNotes.trim() !== ''
                let notesInputId =
                  `complaint-kanban-resolution-notes-${complaintKey}`
                let selectedOfficerValue =
                  officerSelections[complaintKey] !== undefined
                    ? officerSelections[complaintKey]
                    : currentAssignedValue
                let cardClassName = 'complaint-kanban-card'

                if (isSelected) {
                  cardClassName = `${cardClassName} is-selected`
                }

                if (
                  draggedComplaint &&
                  String(draggedComplaint.id) === String(complaint?.id)
                ) {
                  cardClassName = `${cardClassName} is-dragging`
                }

                if (updating) {
                  cardClassName = `${cardClassName} is-updating`
                }

                let assignmentSelectId = `complaint-kanban-assignment-${complaintKey}`

                return (
                  <article
                    key={complaint?.id ?? `${column.slug}-${index}`}
                    className={cardClassName}
                    draggable={!updating}
                    onDragStart={(event) =>
                      handleCardDragStart(event, complaint)
                    }
                    onDragEnd={handleCardDragEnd}
                  >
                    <label className="complaint-kanban-card-selection">
                      <input
                        type="checkbox"
                        className="complaint-kanban-card-selection-checkbox"
                        checked={isSelected}
                        onChange={() =>
                          handleComplaintSelectionChange(complaint)
                        }
                        disabled={updating || complaint?.id == null}
                      />
                      <span>Select</span>
                    </label>
                    <p className="complaint-kanban-card-id">
                      Complaint #{complaint?.id ?? 'Not provided'}
                    </p>
                    <h3 className="complaint-kanban-card-title">
                      {complaint?.title || 'Untitled Complaint'}
                    </h3>
                    <p className="complaint-kanban-card-detail">
                      <strong>Category:</strong>{' '}
                      {complaint?.category || 'Not provided'}
                    </p>
                    <p className="complaint-kanban-card-detail">
                      <strong>Priority:</strong>{' '}
                      {complaint?.priority || 'Not provided'}
                    </p>
                    <p className="complaint-kanban-card-detail">
                      <strong>Location:</strong>{' '}
                      {complaint?.location || 'Not provided'}
                    </p>

                    <p className="complaint-kanban-card-detail">
                      <strong>Assigned Officer:</strong>{' '}
                      {currentAssignmentLabel}
                    </p>

                    <ComplaintPriorityControl
                      key={`${complaintKey}-${complaint?.priority ?? ''}`}
                      complaint={complaint}
                      complaintKey={complaintKey}
                      updating={updating}
                      onPriorityChange={onPriorityChange}
                    />

                    <form
                      className="complaint-kanban-card-assignment"
                      onSubmit={(event) =>
                        handleAssignmentSubmit(
                          event,
                          complaint,
                          selectedOfficerValue,
                        )
                      }
                    >
                      <label
                        className="complaint-kanban-card-assignment-label"
                        htmlFor={assignmentSelectId}
                      >
                        Assign Officer
                      </label>
                      <select
                        id={assignmentSelectId}
                        className="complaint-kanban-card-assignment-select"
                        value={selectedOfficerValue}
                        onChange={(event) =>
                          handleAssignmentSelectChange(complaintKey, event)
                        }
                        disabled={updating}
                      >
                        <option value="">Unassigned</option>
                        {unknownAssignedValue && (
                          <option value={unknownAssignedValue}>
                            Unknown Officer
                          </option>
                        )}
                        {officerList.map((officer) => (
                          <option key={officer.id} value={String(officer.id)}>
                            {officer.name}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="submit"
                        disabled={
                          updating ||
                          selectedOfficerValue === currentAssignedValue
                        }
                      >
                        Save Assignment
                      </Button>
                    </form>

                    <div className="complaint-kanban-card-resolution-notes">
                      <p className="complaint-kanban-card-resolution-notes-display">
                        <strong>Resolution Notes:</strong>{' '}
                        {hasSavedNotes
                          ? savedResolutionNotes
                          : 'No resolution notes yet'}
                      </p>
                      <form
                        className="complaint-kanban-card-resolution-notes-form"
                        onSubmit={(event) =>
                          handleResolutionNotesSubmit(
                            event,
                            complaint,
                            notesValue,
                            canSaveNotes,
                          )
                        }
                      >
                        <label
                          className="complaint-kanban-card-resolution-notes-label"
                          htmlFor={notesInputId}
                        >
                          Update Resolution Notes
                        </label>
                        <textarea
                          id={notesInputId}
                          className="complaint-kanban-card-resolution-notes-input"
                          value={notesValue}
                          onChange={(event) =>
                            handleResolutionNotesInputChange(
                              complaintKey,
                              savedResolutionNotes,
                              event,
                            )
                          }
                          placeholder="Enter resolution notes"
                          rows="3"
                          disabled={updating}
                        ></textarea>
                        <Button
                          type="submit"
                          disabled={updating || !canSaveNotes}
                        >
                          Save Notes
                        </Button>
                      </form>
                    </div>

                    <ComplaintHistory
                      complaintId={complaint?.id}
                      historyLogs={historyLogs}
                    />
                  </article>
                )
              })}
            </div>
          </div>
        )
      })}
    </section>
  )
}

export default ComplaintKanbanBoard
