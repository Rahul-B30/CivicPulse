import { useContext, useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import api from '../../services/api.js'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import BookmarkButton from '../../features/complaints/BookmarkButton.jsx'
import CommentList from '../../features/complaints/CommentList.jsx'
import RelatedComplaints from '../../features/complaints/RelatedComplaints.jsx'
import ShareComplaint from '../../features/complaints/ShareComplaint.jsx'
import UpvoteButton from '../../features/complaints/UpvoteButton.jsx'
import '../../css/ComplaintDetails.css'

function ComplaintDetails() {
  let { id } = useParams()

  return <ComplaintDetailsContent key={String(id ?? '')} complaintId={id} />
}

function ComplaintDetailsContent({ complaintId }) {
  let id = complaintId
  let navigate = useNavigate()
  let { user } = useContext(AuthContext)
  let [complaint, setComplaint] = useState(null)
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let [notFound, setNotFound] = useState(false)
  let [isEditing, setIsEditing] = useState(false)
  let [editTitle, setEditTitle] = useState('')
  let [editCategory, setEditCategory] = useState('')
  let [editDescription, setEditDescription] = useState('')
  let [editPriority, setEditPriority] = useState('')
  let [editLocation, setEditLocation] = useState('')
  let [actionLoading, setActionLoading] = useState(false)
  let [successMessage, setSuccessMessage] = useState('')
  let [actionError, setActionError] = useState('')

  useEffect(() => {
    let isActive = true

    api
      .get(`/complaints/${id}`)
      .then((response) => {
        if (!isActive) {
          return
        }

        if (!response.data) {
          setNotFound(true)
        } else {
          setComplaint(response.data)
        }
        setError('')
        setLoading(false)
      })
      .catch((requestError) => {
        if (!isActive) {
          return
        }

        if (requestError.response && requestError.response.status === 404) {
          setNotFound(true)
        } else {
          setError('Unable to load complaint details. Please try again later.')
        }
        setLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [id])

  let isOwner =
    complaint &&
    user &&
    complaint.userId != null &&
    String(complaint.userId) === String(user.id)

  let categoryOptions = ['Roads', 'Water', 'Electricity', 'Garbage', 'Drainage', 'Other']
  if (editCategory && !categoryOptions.includes(editCategory)) {
    categoryOptions = [editCategory, ...categoryOptions]
  }

  let handleStartEdit = () => {
    setEditTitle(complaint.title || '')
    setEditCategory(complaint.category || '')
    setEditDescription(complaint.description || '')
    setEditPriority(String(complaint.priority || '').toLowerCase())
    setEditLocation(complaint.location || '')
    setSuccessMessage('')
    setActionError('')
    setIsEditing(true)
  }

  let handleCancelEdit = () => {
    setActionError('')
    setIsEditing(false)
  }

  let handleUpdate = (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setActionError('')

    let trimmedTitle = editTitle.trim()
    let trimmedDescription = editDescription.trim()
    let trimmedLocation = editLocation.trim()

    if (
      !trimmedTitle ||
      !editCategory ||
      !trimmedDescription ||
      !editPriority ||
      !trimmedLocation
    ) {
      setActionError('Please fill in all required fields.')
      return
    }

    if (!isOwner) {
      setActionError('You can only edit your own complaints.')
      return
    }

    let updatedData = {
      title: trimmedTitle,
      category: editCategory,
      description: trimmedDescription,
      priority: editPriority,
      location: trimmedLocation,
    }

    setActionLoading(true)

    api
      .patch(`/complaints/${id}`, updatedData)
      .then((response) => {
        let updatedComplaint =
          response.data && typeof response.data === 'object'
            ? response.data
            : { ...complaint, ...updatedData }

        setComplaint(updatedComplaint)
        setSuccessMessage('Complaint updated successfully.')
        setIsEditing(false)
      })
      .catch(() => {
        setActionError('Failed to update complaint. Please try again.')
      })
      .finally(() => {
        setActionLoading(false)
      })
  }

  let handleDelete = () => {
    setSuccessMessage('')
    setActionError('')

    if (!isOwner) {
      setActionError('You can only delete your own complaints.')
      return
    }

    let confirmed = window.confirm(
      'Are you sure you want to delete this complaint?',
    )

    if (!confirmed) {
      return
    }

    setActionLoading(true)

    api
      .delete(`/complaints/${id}`)
      .then(() => {
        navigate('/complaints')
      })
      .catch(() => {
        setActionError('Failed to delete complaint. Please try again.')
        setActionLoading(false)
      })
  }

  return (
    <section className="complaint-details-page">
      <header className="complaint-details-header">
        <div>
          <h1>Complaint Details</h1>
          <p className="complaint-details-subtitle">
            View the full details of this complaint and community activity.
          </p>
        </div>
        <Link to="/complaints" className="details-back-link">
          Back to My Complaints
        </Link>
      </header>

      {successMessage && (
        <p className="complaint-details-success" role="status">
          {successMessage}
        </p>
      )}

      {actionError && (
        <p className="complaint-details-error" role="alert">
          {actionError}
        </p>
      )}

      {loading && (
        <p className="complaint-details-status" role="status">
          Loading complaint details...
        </p>
      )}

      {!loading && error && (
        <p className="complaint-details-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && notFound && (
        <Card className="complaint-details-message">
          <p className="details-message-text" role="alert">
            Complaint not found.
          </p>
        </Card>
      )}

      {!loading && !error && !notFound && complaint && isOwner && isEditing && (
        <Card title="Edit Complaint" className="complaint-details-card">
          <form className="complaint-edit-form" onSubmit={handleUpdate}>
            <Input
              label="Complaint Title"
              type="text"
              name="editTitle"
              value={editTitle}
              onChange={(event) => setEditTitle(event.target.value)}
              placeholder="Enter a short title for your complaint"
              required
            />

            <div className="form-group">
              <label className="form-label" htmlFor="editCategory">
                Category
              </label>
              <select
                id="editCategory"
                className="form-field"
                name="editCategory"
                value={editCategory}
                onChange={(event) => setEditCategory(event.target.value)}
                required
              >
                <option value="">Select a category</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="editDescription">
                Description
              </label>
              <textarea
                id="editDescription"
                className="form-field"
                name="editDescription"
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
                placeholder="Describe the issue in detail"
                rows="4"
                required
              ></textarea>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="editPriority">
                Priority
              </label>
              <select
                id="editPriority"
                className="form-field"
                name="editPriority"
                value={editPriority}
                onChange={(event) => setEditPriority(event.target.value)}
                required
              >
                <option value="">Select a priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <Input
              label="Location / Address"
              type="text"
              name="editLocation"
              value={editLocation}
              onChange={(event) => setEditLocation(event.target.value)}
              placeholder="Enter the location or address of the issue"
              required
            />

            <div className="complaint-form-actions">
              <Button type="submit" disabled={actionLoading}>
                {actionLoading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                variant="secondary"
                onClick={handleCancelEdit}
                disabled={actionLoading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {!loading && !error && !notFound && complaint && !isEditing && (
        <Card title={complaint.title} className="complaint-details-card">
          <dl className="complaint-details-list">
            <div className="detail-row">
              <dt>Complaint ID</dt>
              <dd>{complaint.id}</dd>
            </div>
            <div className="detail-row">
              <dt>Category</dt>
              <dd>{complaint.category}</dd>
            </div>
            <div className="detail-row">
              <dt>Title</dt>
              <dd>{complaint.title}</dd>
            </div>
            <div className="detail-row">
              <dt>Description</dt>
              <dd className="detail-description">{complaint.description}</dd>
            </div>
            <div className="detail-row">
              <dt>Priority</dt>
              <dd>{complaint.priority}</dd>
            </div>
            <div className="detail-row">
              <dt>Location / Address</dt>
              <dd>{complaint.location || 'Not provided'}</dd>
            </div>
            <div className="detail-row">
              <dt>Status</dt>
              <dd>{complaint.status}</dd>
            </div>
          </dl>

          <UpvoteButton
            key={`upvote-${String(complaint.id ?? id)}`}
            complaintId={String(complaint.id ?? id)}
            votes={complaint.votes}
            upvotedBy={complaint.upvotedBy}
            user={user}
          />

          <BookmarkButton
            key={`bookmark-${String(complaint.id ?? id)}:${
              user && user.id !== null && user.id !== undefined
                ? String(user.id)
                : ''
            }`}
            complaintId={String(complaint.id ?? id)}
            user={user}
          />

          <ShareComplaint
            key={`share-${String(complaint.id ?? id)}`}
            complaintId={String(complaint.id ?? id)}
          />

          {isOwner && (
            <div className="complaint-details-actions">
              <Button onClick={handleStartEdit} disabled={actionLoading}>
                Edit Complaint
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={actionLoading}
              >
                {actionLoading ? 'Deleting...' : 'Delete Complaint'}
              </Button>
            </div>
          )}
        </Card>
      )}

      {!loading && !error && !notFound && complaint && (
        <CommentList complaintId={String(complaint.id ?? id)} />
      )}

      {!loading && !error && !notFound && complaint && (
        <RelatedComplaints
          key={`related-${String(complaint.id ?? id)}`}
          complaintId={String(complaint.id ?? id)}
          category={complaint.category}
        />
      )}
    </section>
  )
}

export default ComplaintDetails
