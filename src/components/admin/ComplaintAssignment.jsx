import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import Button from '../common/Button'
import api from '../../services/api.js'
import { notifyComplaintAssigned } from '../../features/notifications/notificationService.js'
import '../../css/ComplaintAssignment.css'

function ComplaintAssignment({
  complaint,
  officers,
  onAssignmentUpdated,
}) {
  let { user } = useContext(AuthContext)
  let [selectedOfficerValue, setSelectedOfficerValue] = useState(
    complaint && complaint.assignedTo != null
      ? String(complaint.assignedTo)
      : '',
  )
  let [saving, setSaving] = useState(false)
  let [successMessage, setSuccessMessage] = useState('')
  let [errorMessage, setErrorMessage] = useState('')
  let assignedTo = complaint?.assignedTo

  useEffect(() => {
    setSelectedOfficerValue(
      assignedTo != null ? String(assignedTo) : '',
    )
  }, [assignedTo])

  let officerList = Array.isArray(officers) ? officers : []
  let assignedOfficer = null

  if (complaint && complaint.assignedTo != null) {
    assignedOfficer = officerList.find(
      (officer) => String(officer.id) === String(complaint.assignedTo),
    )
  }

  let currentAssignmentLabel = 'Unassigned'

  if (complaint && complaint.assignedTo != null) {
    currentAssignmentLabel = assignedOfficer
      ? assignedOfficer.name
      : 'Unknown Officer'
  }

  let handleOfficerChange = (event) => {
    setSelectedOfficerValue(event.target.value)
    setSuccessMessage('')
    setErrorMessage('')
  }

  let handleSubmit = (event) => {
    event.preventDefault()

    if (saving) {
      return
    }

    let selectedOfficer = officerList.find(
      (officer) => String(officer.id) === selectedOfficerValue,
    )
    let selectedOfficerId = selectedOfficer ? selectedOfficer.id : null

    setSaving(true)
    setSuccessMessage('')
    setErrorMessage('')

    api
      .patch(`/complaints/${complaint.id}`, {
        assignedTo: selectedOfficerId,
      })
      .then((response) => {
        let updatedComplaint =
          response.data && typeof response.data === 'object'
            ? response.data
            : { ...complaint, assignedTo: selectedOfficerId }

        setSuccessMessage(
          selectedOfficerId === null
            ? 'Complaint unassigned successfully.'
            : 'Officer assigned successfully.',
        )

        let previousAssignedTo =
          complaint?.assignedTo != null
            ? String(complaint.assignedTo).trim()
            : ''
        let updatedAssignedTo =
          updatedComplaint?.assignedTo != null
            ? String(updatedComplaint.assignedTo).trim()
            : ''

        if (
          updatedAssignedTo !== '' &&
          updatedAssignedTo !== previousAssignedTo
        ) {
          let adminActor = user != null ? user : { role: 'admin' }
          notifyComplaintAssigned(updatedComplaint, adminActor).catch(
            () => {},
          )
        }

        if (onAssignmentUpdated) {
          onAssignmentUpdated(updatedComplaint)
        }
      })
      .catch(() => {
        setErrorMessage(
          'Unable to update assignment. Please try again.',
        )
      })
      .finally(() => {
        setSaving(false)
      })
  }

  return (
    <div className="complaint-assignment">
      <p className="complaint-assignment-current">
        Current Officer: <strong>{currentAssignmentLabel}</strong>
      </p>

      <form className="complaint-assignment-form" onSubmit={handleSubmit}>
        <label
          className="complaint-assignment-label"
          htmlFor={`complaint-assignment-${complaint?.id}`}
        >
          Assign Officer
        </label>
        <select
          id={`complaint-assignment-${complaint?.id}`}
          className="complaint-assignment-select"
          value={selectedOfficerValue}
          onChange={handleOfficerChange}
          disabled={saving}
        >
          <option value="">Unassigned</option>
          {officerList.map((officer) => (
            <option key={officer.id} value={String(officer.id)}>
              {officer.name}
            </option>
          ))}
        </select>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Assignment'}
        </Button>
      </form>

      {saving && (
        <p className="complaint-assignment-status" role="status">
          Updating assignment...
        </p>
      )}
      {!saving && successMessage && (
        <p className="complaint-assignment-success" role="status">
          {successMessage}
        </p>
      )}
      {errorMessage && (
        <p className="complaint-assignment-error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
}

export default ComplaintAssignment
