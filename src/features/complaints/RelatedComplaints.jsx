import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api.js'
import Card from '../../components/common/Card.jsx'
import '../../css/RelatedComplaints.css'

function normalizeCategory(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
}

function RelatedComplaints({ complaintId, category }) {
  let currentComplaintId =
    complaintId === null || complaintId === undefined
      ? ''
      : String(complaintId).trim()
  let currentCategory = normalizeCategory(category)
  let [relatedState, setRelatedState] = useState({
    complaintId: currentComplaintId,
    category: currentCategory,
    complaints: [],
    loading: true,
    error: '',
  })
  let stateMatchesRequest =
    relatedState.complaintId === currentComplaintId &&
    relatedState.category === currentCategory
  let relatedComplaints = stateMatchesRequest
    ? relatedState.complaints
    : []
  let loading = stateMatchesRequest ? relatedState.loading : true
  let error = stateMatchesRequest ? relatedState.error : ''

  useEffect(() => {
    let isActive = true
    let requestComplaintId =
      complaintId === null || complaintId === undefined
        ? ''
        : String(complaintId).trim()
    let requestCategory = normalizeCategory(category)

    api
      .get('/complaints')
      .then((response) => {
        if (!isActive) {
          return
        }

        let complaintData = Array.isArray(response.data) ? response.data : []
        let seenComplaintIds = new Set()
        let matchingComplaints = []

        if (requestCategory !== '') {
          complaintData.forEach((complaint) => {
            if (!complaint || complaint.id === null || complaint.id === undefined) {
              return
            }

            let candidateId = String(complaint.id).trim()

            if (
              candidateId === '' ||
              candidateId === requestComplaintId ||
              normalizeCategory(complaint.category) !== requestCategory ||
              seenComplaintIds.has(candidateId)
            ) {
              return
            }

            seenComplaintIds.add(candidateId)
            matchingComplaints.push(complaint)
          })
        }

        setRelatedState({
          complaintId: requestComplaintId,
          category: requestCategory,
          complaints: matchingComplaints,
          loading: false,
          error: '',
        })
      })
      .catch(() => {
        if (!isActive) {
          return
        }

        setRelatedState({
          complaintId: requestComplaintId,
          category: requestCategory,
          complaints: [],
          loading: false,
          error: 'Unable to load related complaints. Please try again later.',
        })
      })

    return () => {
      isActive = false
    }
  }, [category, complaintId, currentCategory, currentComplaintId])

  return (
    <Card title="Related Complaints" className="related-complaints-card">
      <div className="related-complaints">
        {loading && (
          <p className="related-complaints-status" role="status">
            Loading related complaints...
          </p>
        )}

        {!loading && error && (
          <p className="related-complaints-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && relatedComplaints.length === 0 && (
          <p className="related-complaints-empty" role="status">
            No related complaints found.
          </p>
        )}

        {!loading && !error && relatedComplaints.length > 0 && (
          <ul className="related-complaints-list">
            {relatedComplaints.map((complaint) => (
              <li key={String(complaint.id)} className="related-complaints-item">
                <div className="related-complaint-details">
                  <h3 className="related-complaint-title">
                    {String(complaint.title || '').trim() ||
                      'Untitled complaint'}
                  </h3>
                  <p className="related-complaint-meta">
                    <span>
                      Category: <strong>{complaint.category || 'Other'}</strong>
                    </span>
                    <span>
                      Priority: <strong>{complaint.priority || 'Unknown'}</strong>
                    </span>
                    <span>
                      Status: <strong>{complaint.status || 'Unknown'}</strong>
                    </span>
                  </p>
                </div>

                <Link
                  to={`/complaints/${complaint.id}`}
                  className="related-complaint-link"
                >
                  View Details
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

export default RelatedComplaints
