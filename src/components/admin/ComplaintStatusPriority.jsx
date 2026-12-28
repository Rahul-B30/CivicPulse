import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import Button from '../common/Button'
import api from '../../services/api.js'
import { notifyComplaintStatusChanged } from '../../features/notifications/notificationService.js'
import '../../css/ComplaintStatusPriority.css'

function normalizeValue(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function ComplaintStatusPriority({ complaint, onComplaintUpdated }) {
  let { user } = useContext(AuthContext)
  let complaintStatus = normalizeValue(complaint?.status)
  let complaintPriority = normalizeValue(complaint?.priority)

  let [status, setStatus] = useState(complaintStatus)
  let [priority, setPriority] = useState(complaintPriority)
  let [saving, setSaving] = useState(false)
  let [successMessage, setSuccessMessage] = useState('')
  let [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    setStatus(complaintStatus)
    setPriority(complaintPriority)
  }, [complaintStatus, complaintPriority])

  let statusOptions = [
    { label: 'Reported', value: 'reported' },
    { label: 'In Progress', value: 'in progress' },
    { label: 'Resolved', value: 'resolved' },
    { label: 'Rejected', value: 'rejected' },
  ]

  let priorityOptions = [
    { label: 'High', value: 'high' },
    { label: 'Medium', value: 'medium' },
    { label: 'Low', value: 'low' },
  ]

  let handleStatusChange = (event) => {
    setStatus(event.target.value)
    setSuccessMessage('')
    setErrorMessage('')
  }

  let handlePriorityChange = (event) => {
    setPriority(event.target.value)
    setSuccessMessage('')
    setErrorMessage('')
  }

  let handleSubmit = (event) => {
    event.preventDefault()

    if (saving) {
      return
    }

    if (
      status === complaintStatus &&
      priority === complaintPriority
    ) {
      setSuccessMessage('')
      setErrorMessage('No changes to save.')
      return
    }

    if (!status || !priority) {
      setSuccessMessage('')
      setErrorMessage('Please select both status and priority.')
      return
    }

    setSaving(true)
    setSuccessMessage('')
    setErrorMessage('')

    api
      .patch(`/complaints/${complaint.id}`, {
        status: status,
        priority: priority,
      })
      .then((response) => {
        let updatedComplaint =
          response.data && typeof response.data === 'object'
            ? response.data
            : { ...complaint, status: status, priority: priority }

        setSuccessMessage(
          'Complaint status and priority updated successfully.',
        )

        if (
          normalizeValue(complaint?.status) !==
          normalizeValue(updatedComplaint?.status)
        ) {
          let adminActor = user != null ? user : { role: 'admin' }
          notifyComplaintStatusChanged(
            complaint,
            updatedComplaint,
            adminActor,
          ).catch(() => {})
        }

        if (onComplaintUpdated) {
          onComplaintUpdated(updatedComplaint)
        }
      })
      .catch(() => {
        setErrorMessage(
          'Unable to update complaint. Please try again.',
        )
      })
      .finally(() => {
        setSaving(false)
      })
  }

  return (
    <div className="complaint-status-priority">
      <form
        className="complaint-status-priority-form"
        onSubmit={handleSubmit}
      >
        <div className="complaint-status-priority-field">
          <label
            className="complaint-status-priority-label"
            htmlFor={`complaint-status-${complaint?.id}`}
          >
            Status
          </label>
          <select
            id={`complaint-status-${complaint?.id}`}
            className="complaint-status-priority-select"
            value={status}
            onChange={handleStatusChange}
            disabled={saving}
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="complaint-status-priority-field">
          <label
            className="complaint-status-priority-label"
            htmlFor={`complaint-priority-${complaint?.id}`}
          >
            Priority
          </label>
          <select
            id={`complaint-priority-${complaint?.id}`}
            className="complaint-status-priority-select"
            value={priority}
            onChange={handlePriorityChange}
            disabled={saving}
          >
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>

      {saving && (
        <p className="complaint-status-priority-status" role="status">
          Saving changes...
        </p>
      )}
      {!saving && successMessage && (
        <p className="complaint-status-priority-success" role="status">
          {successMessage}
        </p>
      )}
      {errorMessage && (
        <p className="complaint-status-priority-error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
}

export default ComplaintStatusPriority
