import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import api from '../../services/api.js'
import '../../css/OfficerComplaints.css'

function OfficerComplaints() {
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

  return (
    <DashboardLayout>
      <section className="officer-complaints">
        <header className="officer-complaints-header">
          <h1>Assigned Complaints</h1>
          <p className="officer-complaints-description">
            Review complaints assigned to you.
          </p>
        </header>

        {loading && (
          <p className="officer-complaints-status" role="status">
            Loading assigned complaints...
          </p>
        )}

        {!loading && error && (
          <p className="officer-complaints-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && (
          <section className="officer-assigned-complaints">
            {totalAssignedComplaints === 0 && (
              <p className="officer-empty-state" role="status">
                No complaints are currently assigned to you.
              </p>
            )}

            {totalAssignedComplaints > 0 && (
              <div className="officer-complaint-list">
                {assignedComplaints.map((complaint, index) => (
                  <article
                    className="officer-complaint-item"
                    key={complaint.id ?? index}
                  >
                    <p className="officer-complaint-id">
                      Complaint #{complaint.id ?? 'Not provided'}
                    </p>
                    <h3>{complaint.title || 'Untitled Complaint'}</h3>
                    <p>
                      <strong>Category:</strong>{' '}
                      {complaint.category || 'Not provided'}
                    </p>
                    <p>
                      <strong>Priority:</strong>{' '}
                      {complaint.priority || 'Not provided'}
                    </p>
                    <p>
                      <strong>Current Status:</strong>{' '}
                      {complaint.status || 'Not provided'}
                    </p>
                    <p>
                      <strong>Location:</strong>{' '}
                      {complaint.location || 'Not provided'}
                    </p>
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

export default OfficerComplaints
