import { useState } from 'react'
import Button from '../common/Button'
import '../../css/OfficerComplaintStatus.css'

let statusOptions = [
  { label: 'Reported', value: 'reported' },
  { label: 'In Progress', value: 'in progress' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Rejected', value: 'rejected' },
]

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function isKnownStatus(value) {
  return statusOptions.some((option) => option.value === value)
}

function getStatusLabel(value) {
  let normalizedValue = normalizeStatus(value)
  let matchingOption = statusOptions.find(
    (option) => option.value === normalizedValue,
  )

  if (matchingOption) {
    return matchingOption.label
  }

  if (value != null && String(value).trim() !== '') {
    return String(value).trim()
  }

  return 'Not provided'
}

function OfficerComplaintStatus({ complaint, onStatusUpdate }) {
  let currentStatus = normalizeStatus(complaint?.status)
  let [selectedStatus, setSelectedStatus] = useState(
    isKnownStatus(currentStatus) ? currentStatus : '',
  )
  let [saving, setSaving] = useState(false)
  let [validationError, setValidationError] = useState('')
  let [errorMessage, setErrorMessage] = useState('')
  let [successMessage, setSuccessMessage] = useState('')

  let handleStatusChange = (event) => {
    setSelectedStatus(event.target.value)
    setValidationError('')
    setErrorMessage('')
    setSuccessMessage('')
  }

  let handleSubmit = (event) => {
    event.preventDefault()

    if (saving) {
      return
    }

    if (!complaint || complaint.id == null) {
      setSuccessMessage('')
      setErrorMessage('')
      setValidationError('Unable to update this complaint.')
      return
    }

    if (!isKnownStatus(selectedStatus)) {
      setSuccessMessage('')
      setErrorMessage('')
      setValidationError('Please select a valid complaint status.')
      return
    }

    if (selectedStatus === currentStatus) {
      setSuccessMessage('')
      setErrorMessage('')
      setValidationError('Select a different status before saving.')
      return
    }

    if (!onStatusUpdate) {
      setSuccessMessage('')
      setValidationError('')
      setErrorMessage('Unable to update complaint status. Please try again.')
      return
    }

    setValidationError('')
    setErrorMessage('')
    setSuccessMessage('')
    setSaving(true)

    Promise.resolve(onStatusUpdate(complaint, selectedStatus))
      .then((result) => {
        if (result && result.success) {
          setSuccessMessage('Complaint status updated successfully.')
          return
        }

        setErrorMessage(
          result && result.error
            ? result.error
            : 'Unable to update complaint status. Please try again.',
        )
      })
      .catch(() => {
        setErrorMessage(
          'Unable to update complaint status. Please try again.',
        )
      })
      .finally(() => {
        setSaving(false)
      })
  }

  let statusSelectId = `officer-complaint-status-${
    complaint?.id ?? 'unknown'
  }`
  let displayedError = validationError || errorMessage

  return (
    <div className="officer-complaint-status">
      <p className="officer-complaint-status-current">
        <strong>Current Status:</strong>{' '}
        {getStatusLabel(complaint?.status)}
      </p>

      <form
        className="officer-complaint-status-form"
        onSubmit={handleSubmit}
      >
        <label
          className="officer-complaint-status-label"
          htmlFor={statusSelectId}
        >
          Update Status
        </label>
        <select
          id={statusSelectId}
          className="officer-complaint-status-select"
          value={selectedStatus}
          onChange={handleStatusChange}
          disabled={saving}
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
            saving ||
            !isKnownStatus(selectedStatus) ||
            selectedStatus === currentStatus
          }
        >
          {saving ? 'Saving...' : 'Save Status'}
        </Button>
      </form>

      {saving && (
        <p className="officer-complaint-status-saving" role="status">
          Saving status...
        </p>
      )}

      {!saving && displayedError && (
        <p className="officer-complaint-status-error" role="alert">
          {displayedError}
        </p>
      )}

      {!saving && !displayedError && successMessage && (
        <p className="officer-complaint-status-success" role="status">
          {successMessage}
        </p>
      )}
    </div>
  )
}

export default OfficerComplaintStatus
