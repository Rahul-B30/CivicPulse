import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import OfficerComplaintStatus from '../../components/officer/OfficerComplaintStatus'
import api from '../../services/api.js'
import { notifyComplaintStatusChanged } from '../../features/notifications/notificationService.js'
import '../../css/OfficerUpdateStatus.css'

let validComplaintStatuses = [
  'reported',
  'in progress',
  'resolved',
  'rejected',
]

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function OfficerUpdateStatus() {
  let { user } = useContext(AuthContext)
  let [complaints, setComplaints] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/complaints')
      .then((response) => {
        let complaintData = Array.isArray(response.data)
          ? response.data
          : []

        setComplaints(complaintData)
        setError('')
        setLoading(false)
      })
      .catch(() => {
        setComplaints([])
        setError(
          'Unable to load assigned complaints. Please try again later.',
        )
        setLoading(false)
      })
  }, [])

  let officerId = user?.id != null ? String(user.id) : ''
  let assignedComplaints =
    officerId === ''
      ? []
      : complaints.filter(
          (complaint) =>
            complaint != null &&
            complaint.assignedTo != null &&
            String(complaint.assignedTo) === officerId,
        )
  let totalAssignedComplaints = assignedComplaints.length

  let handleComplaintStatusUpdate = (complaint, nextStatus) => {
    let complaintKey =
      complaint && complaint.id != null ? String(complaint.id) : ''
    let storedComplaint =
      complaintKey === ''
        ? null
        : complaints.find(
            (item) =>
              item != null && String(item.id) === complaintKey,
          )
    let isAssignedToLoggedInOfficer =
      storedComplaint != null &&
      officerId !== '' &&
      storedComplaint.assignedTo != null &&
      String(storedComplaint.assignedTo) === officerId

    if (!isAssignedToLoggedInOfficer) {
      return Promise.resolve({
        success: false,
        error: 'You can only update complaints assigned to you.',
      })
    }

    let normalizedStatus = normalizeStatus(nextStatus)
    let isValidStatus = validComplaintStatuses.includes(normalizedStatus)

    if (!isValidStatus) {
      return Promise.resolve({
        success: false,
        error: 'Please select a valid complaint status.',
      })
    }

    if (normalizeStatus(storedComplaint.status) === normalizedStatus) {
      return Promise.resolve({
        success: false,
        error: 'Select a different status before saving.',
      })
    }

    return api
      .patch(`/complaints/${storedComplaint.id}`, {
        status: normalizedStatus,
      })
      .then((response) => {
        let responseData =
          response &&
          response.data &&
          typeof response.data === 'object' &&
          !Array.isArray(response.data)
            ? response.data
            : {}
        let updatedComplaint = {
          ...storedComplaint,
          ...responseData,
          status: normalizedStatus,
        }

        setComplaints((currentComplaints) =>
          currentComplaints.map((savedComplaint) =>
            String(savedComplaint?.id) === complaintKey
              ? { ...savedComplaint, ...updatedComplaint }
              : savedComplaint,
          ),
        )

        let officerActor = user != null ? user : { role: 'officer' }
        notifyComplaintStatusChanged(
          storedComplaint,
          updatedComplaint,
          officerActor,
        ).catch(() => {})

        return { success: true, complaint: updatedComplaint }
      })
      .catch(() => {
        return {
          success: false,
          error: 'Unable to update complaint status. Please try again.',
        }
      })
  }

  return (
    <DashboardLayout>
      <section className="officer-update-status">
        <header className="officer-update-status-header">
          <h1>Update Complaint Status</h1>
          <p className="officer-update-status-description">
            Select a complaint assigned to you and update its status.
          </p>
        </header>

        {loading && (
          <p className="officer-update-status-loading" role="status">
            Loading assigned complaints...
          </p>
        )}

        {!loading && error && (
          <p className="officer-update-status-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && (
          <section className="officer-update-status-list-section">
            {totalAssignedComplaints === 0 && (
              <p className="officer-update-status-empty" role="status">
                No complaints are currently assigned to you.
              </p>
            )}

            {totalAssignedComplaints > 0 && (
              <div className="officer-update-status-list">
                {assignedComplaints.map((complaint, index) => (
                  <article
                    className="officer-update-status-item"
                    key={complaint.id ?? index}
                  >
                    <p className="officer-update-status-id">
                      Complaint #{complaint.id ?? 'Not provided'}
                    </p>
                    <h2>{complaint.title || 'Untitled Complaint'}</h2>
                    <p>
                      <strong>Category:</strong>{' '}
                      {complaint.category || 'Not provided'}
                    </p>
                    <p>
                      <strong>Priority:</strong>{' '}
                      {complaint.priority || 'Not provided'}
                    </p>
                    <p>
                      <strong>Location:</strong>{' '}
                      {complaint.location || 'Not provided'}
                    </p>
                    <OfficerComplaintStatus
                      complaint={complaint}
                      onStatusUpdate={handleComplaintStatusUpdate}
                    />
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </section>
    </DashboardLayout>
  )
}

export default OfficerUpdateStatus
