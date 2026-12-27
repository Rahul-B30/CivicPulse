import { useState, useContext } from 'react'
import { AuthContext } from '../../context/AuthContext'
import api from '../../services/api.js'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import LocationPicker from '../../components/forms/LocationPicker'
import { notifyComplaintSubmitted } from '../../features/notifications/notificationService.js'
import '../../css/ComplaintForm.css'

function ComplaintForm() {
  let { user } = useContext(AuthContext)
  let [title, setTitle] = useState('')
  let [category, setCategory] = useState('')
  let [description, setDescription] = useState('')
  let [priority, setPriority] = useState('')
  let [location, setLocation] = useState('')
  let [latitude, setLatitude] = useState(null)
  let [longitude, setLongitude] = useState(null)
  let [loading, setLoading] = useState(false)
  let [successMessage, setSuccessMessage] = useState('')
  let [errorMessage, setErrorMessage] = useState('')

  let handleLocationSelect = (coordinates) => {
    setLatitude(coordinates.latitude)
    setLongitude(coordinates.longitude)
  }

  let handleSubmit = (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    let trimmedTitle = title.trim()
    let trimmedDescription = description.trim()
    let trimmedLocation = location.trim()

    if (!trimmedTitle || !category || !trimmedDescription || !priority || !trimmedLocation) {
      setErrorMessage('Please fill in all required fields.')
      return
    }

    if (!user || !user.id) {
      setErrorMessage('You must be logged in to submit a complaint.')
      return
    }

    let complaintData = {
      title: trimmedTitle,
      category: category,
      description: trimmedDescription,
      priority: priority.toLowerCase(),
      location: trimmedLocation,
      latitude: latitude,
      longitude: longitude,
      status: 'reported',
      userId: user.id,
      assignedTo: null,
      votes: 0,
      createdAt: new Date().toISOString(),
    }

    setLoading(true)

    api
      .post('/complaints', complaintData)
      .then((response) => {
        let createdComplaint =
          response &&
          response.data &&
          typeof response.data === 'object' &&
          !Array.isArray(response.data)
            ? response.data
            : {}
        let submittedComplaint = { ...complaintData, ...createdComplaint }

        setSuccessMessage('Complaint submitted successfully.')
        setTitle('')
        setCategory('')
        setDescription('')
        setPriority('')
        setLocation('')
        setLatitude(null)
        setLongitude(null)

        if (submittedComplaint.id != null) {
          notifyComplaintSubmitted(submittedComplaint).catch(() => {})
        }
      })
      .catch(() => {
        setErrorMessage('Failed to submit complaint. Please try again.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <main className="complaint-form-page">
      <section className="complaint-form-card">
        <h1>Submit a Complaint</h1>

        <form className="complaint-form" onSubmit={handleSubmit}>
          <Input
            label="Complaint Title"
            type="text"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter a short title for your complaint"
            required
          />

          <div className="form-group">
            <label className="form-label" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              className="form-field"
              name="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
            >
              <option value="">Select a category</option>
              <option value="Roads">Roads</option>
              <option value="Water">Water</option>
              <option value="Electricity">Electricity</option>
              <option value="Garbage">Garbage</option>
              <option value="Drainage">Drainage</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              className="form-field"
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe the issue in detail"
              rows="4"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="priority">
              Priority
            </label>
            <select
              id="priority"
              className="form-field"
              name="priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              required
            >
              <option value="">Select a priority</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <Input
            label="Location / Address"
            type="text"
            name="location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Enter the location or address of the issue"
            required
          />

          <LocationPicker onLocationSelect={handleLocationSelect} />

          {loading && <p className="complaint-form-status">Submitting complaint...</p>}
          {errorMessage && <p className="complaint-form-error">{errorMessage}</p>}
          {successMessage && <p className="complaint-form-success">{successMessage}</p>}

          <Button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </Button>
        </form>
      </section>
    </main>
  )
}

export default ComplaintForm
