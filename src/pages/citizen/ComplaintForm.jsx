import { useState, useContext, useEffect, useRef } from 'react'
import { AuthContext } from '../../context/AuthContext'
import api from '../../services/api.js'
import {
  clearComplaintDraft,
  readComplaintDraft,
  saveComplaintDraft,
} from '../../services/complaintDraft.js'
import {
  NOMINATIM_ATTRIBUTION,
  resolveAddressCoordinates,
} from '../../services/geocoding.js'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import ComplaintCategory from '../../features/complaints/ComplaintCategory.jsx'
import ComplaintDetails from '../../features/complaints/ComplaintDetails.jsx'
import ComplaintLocation from '../../features/complaints/ComplaintLocation.jsx'
import ComplaintReview from '../../features/complaints/ComplaintReview.jsx'
import { notifyComplaintSubmitted } from '../../features/notifications/notificationService.js'
import '../../css/ComplaintForm.css'

function hasValidCoordinates(latitudeValue, longitudeValue) {
  if (
    latitudeValue === null ||
    latitudeValue === undefined ||
    longitudeValue === null ||
    longitudeValue === undefined
  ) {
    return false
  }

  if (
    String(latitudeValue).trim() === '' ||
    String(longitudeValue).trim() === ''
  ) {
    return false
  }

  let parsedLatitude = Number(latitudeValue)
  let parsedLongitude = Number(longitudeValue)

  if (!Number.isFinite(parsedLatitude) || !Number.isFinite(parsedLongitude)) {
    return false
  }

  return (
    parsedLatitude >= -90 &&
    parsedLatitude <= 90 &&
    parsedLongitude >= -180 &&
    parsedLongitude <= 180
  )
}

function ComplaintFormWizard({ user }) {
  let normalizedUserId =
    user && user.id != null ? String(user.id).trim() : ''
  let [initialDraft] = useState(() => readComplaintDraft(normalizedUserId))
  let [title, setTitle] = useState(initialDraft ? initialDraft.title : '')
  let [category, setCategory] = useState(
    initialDraft ? initialDraft.category : '',
  )
  let [description, setDescription] = useState(
    initialDraft ? initialDraft.description : '',
  )
  let [priority, setPriority] = useState(
    initialDraft ? initialDraft.priority : '',
  )
  let [location, setLocation] = useState(
    initialDraft ? initialDraft.location : '',
  )
  let [latitude, setLatitude] = useState(
    initialDraft ? initialDraft.latitude : null,
  )
  let [longitude, setLongitude] = useState(
    initialDraft ? initialDraft.longitude : null,
  )
  let [loading, setLoading] = useState(false)
  let [successMessage, setSuccessMessage] = useState('')
  let [errorMessage, setErrorMessage] = useState('')
  let [isSubmitConfirmationOpen, setIsSubmitConfirmationOpen] =
    useState(false)
  let [currentStep, setCurrentStep] = useState(
    initialDraft ? initialDraft.currentStep : 1,
  )
  let [categoryError, setCategoryError] = useState('')
  let [detailsErrors, setDetailsErrors] = useState({
    title: '',
    description: '',
    priority: '',
  })
  let [locationError, setLocationError] = useState('')
  let [evidenceImages, setEvidenceImages] = useState([])
  let evidenceUrlsRef = useRef([])
  let evidenceIdRef = useRef(0)
  let submissionInProgressRef = useRef(false)

  useEffect(() => {
    return () => {
      evidenceUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url)
      })
      evidenceUrlsRef.current = []
    }
  }, [])

  useEffect(() => {
    if (!normalizedUserId) {
      return
    }

    saveComplaintDraft(normalizedUserId, {
      category: category,
      title: title,
      description: description,
      priority: priority,
      location: location,
      latitude: latitude,
      longitude: longitude,
      currentStep: currentStep,
    })
  }, [
    normalizedUserId,
    category,
    title,
    description,
    priority,
    location,
    latitude,
    longitude,
    currentStep,
  ])

  let wizardSteps = [
    { number: 1, title: 'Category' },
    { number: 2, title: 'Issue Details' },
    { number: 3, title: 'Location' },
    { number: 4, title: 'Final Review' },
  ]

  let handleLocationChange = (nextLocation) => {
    setLocation(nextLocation)

    if (locationError && nextLocation.trim()) {
      setLocationError('')
    }
  }

  let handleLocationSelect = (coordinates) => {
    let nextLatitude = coordinates ? coordinates.latitude : null
    let nextLongitude = coordinates ? coordinates.longitude : null

    setLatitude(nextLatitude)
    setLongitude(nextLongitude)

    if (
      locationError &&
      hasValidCoordinates(nextLatitude, nextLongitude)
    ) {
      setLocationError('')
    }
  }

  let validateLocation = () => {
    let hasAddress = Boolean(location.trim())
    let hasCoordinates = hasValidCoordinates(latitude, longitude)

    if (!hasAddress && !hasCoordinates) {
      setLocationError(
        'Please enter a location or use your current location.',
      )
      return false
    }

    setLocationError('')
    return true
  }

  let handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory)

    if (categoryError) {
      setCategoryError('')
    }
  }

  let handleTitleChange = (nextTitle) => {
    setTitle(nextTitle)

    if (detailsErrors.title && nextTitle.trim()) {
      setDetailsErrors((previousErrors) => ({
        ...previousErrors,
        title: '',
      }))
    }
  }

  let handleDescriptionChange = (nextDescription) => {
    setDescription(nextDescription)

    if (detailsErrors.description && nextDescription.trim()) {
      setDetailsErrors((previousErrors) => ({
        ...previousErrors,
        description: '',
      }))
    }
  }

  let handlePriorityChange = (nextPriority) => {
    setPriority(nextPriority)

    if (detailsErrors.priority && nextPriority) {
      setDetailsErrors((previousErrors) => ({
        ...previousErrors,
        priority: '',
      }))
    }
  }

  let revokeEvidenceUrl = (previewUrl) => {
    URL.revokeObjectURL(previewUrl)
    evidenceUrlsRef.current = evidenceUrlsRef.current.filter(
      (url) => url !== previewUrl,
    )
  }

  let clearEvidenceImages = () => {
    evidenceUrlsRef.current.forEach((url) => {
      URL.revokeObjectURL(url)
    })
    evidenceUrlsRef.current = []
    setEvidenceImages([])
  }

  let handleEvidenceFilesSelected = (files) => {
    let nextImages = files.map((file) => {
      let previewUrl = URL.createObjectURL(file)
      evidenceIdRef.current += 1
      evidenceUrlsRef.current.push(previewUrl)

      return {
        id: `evidence-${Date.now()}-${evidenceIdRef.current}`,
        file: file,
        previewUrl: previewUrl,
      }
    })

    setEvidenceImages((previousImages) => [...previousImages, ...nextImages])
  }

  let handleEvidenceRemove = (imageId) => {
    let imageToRemove = evidenceImages.find((image) => image.id === imageId)

    if (imageToRemove) {
      revokeEvidenceUrl(imageToRemove.previewUrl)
    }

    setEvidenceImages((previousImages) =>
      previousImages.filter((image) => image.id !== imageId),
    )
  }

  let validateDetails = () => {
    let nextErrors = {
      title: '',
      description: '',
      priority: '',
    }

    if (!title.trim()) {
      nextErrors.title = 'Please enter a complaint title.'
    }

    if (!description.trim()) {
      nextErrors.description = 'Please enter a description.'
    }

    if (!priority) {
      nextErrors.priority = 'Please select a priority.'
    }

    setDetailsErrors(nextErrors)

    return !nextErrors.title && !nextErrors.description && !nextErrors.priority
  }

  let handleNext = () => {
    if (currentStep === 1) {
      if (!category) {
        setCategoryError('Please select a category.')
        return
      }

      setCategoryError('')
      setCurrentStep(2)
      return
    }

    if (currentStep === 2 && validateDetails()) {
      setCurrentStep(3)
      return
    }

    if (currentStep === 3 && validateLocation()) {
      setCurrentStep(4)
    }
  }

  let handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((step) => step - 1)
    }
  }

  let handleOpenSubmitConfirmation = () => {
    if (submissionInProgressRef.current || loading) {
      return
    }

    setIsSubmitConfirmationOpen(true)
  }

  let handleCancelConfirmation = () => {
    if (submissionInProgressRef.current || loading) {
      return
    }

    setIsSubmitConfirmationOpen(false)
  }

  let handleSubmit = async (event) => {
    event.preventDefault()

    if (submissionInProgressRef.current) {
      return
    }

    setSuccessMessage('')
    setErrorMessage('')

    let trimmedTitle = title.trim()
    let trimmedDescription = description.trim()
    let trimmedLocation = location.trim()
    let hasValidLocation =
      trimmedLocation !== '' || hasValidCoordinates(latitude, longitude)

    if (!trimmedTitle || !category || !trimmedDescription || !priority || !hasValidLocation) {
      setErrorMessage('Please fill in all required fields.')
      return
    }

    if (!user || !user.id) {
      setErrorMessage('You must be logged in to submit a complaint.')
      return
    }

    submissionInProgressRef.current = true
    setLoading(true)

    try {
      let finalLatitude = latitude
      let finalLongitude = longitude

      if (!hasValidCoordinates(finalLatitude, finalLongitude)) {
        finalLatitude = null
        finalLongitude = null

        if (trimmedLocation !== '') {
          try {
            let resolvedCoordinates =
              await resolveAddressCoordinates(trimmedLocation)

            if (
              resolvedCoordinates &&
              hasValidCoordinates(
                resolvedCoordinates.latitude,
                resolvedCoordinates.longitude,
              )
            ) {
              finalLatitude = resolvedCoordinates.latitude
              finalLongitude = resolvedCoordinates.longitude
            }
          } catch {
            finalLatitude = null
            finalLongitude = null
          }
        }
      }

      setLatitude(finalLatitude)
      setLongitude(finalLongitude)

      let complaintData = {
        title: trimmedTitle,
        category: category,
        description: trimmedDescription,
        priority: priority.toLowerCase(),
        location: trimmedLocation,
        latitude: finalLatitude,
        longitude: finalLongitude,
        status: 'reported',
        userId: user.id,
        assignedTo: null,
        votes: 0,
        createdAt: new Date().toISOString(),
      }

      let response = await api.post('/complaints', complaintData)
      let createdComplaint =
        response &&
        response.data &&
        typeof response.data === 'object' &&
        !Array.isArray(response.data)
          ? response.data
          : {}
      let submittedComplaint = { ...complaintData, ...createdComplaint }

      setSuccessMessage('Complaint submitted successfully.')
      clearComplaintDraft(normalizedUserId)
      setTitle('')
      setCategory('')
      setDescription('')
      setPriority('')
      setLocation('')
      setLatitude(null)
      setLongitude(null)
      setCurrentStep(1)
      clearEvidenceImages()

      if (submittedComplaint.id != null) {
        notifyComplaintSubmitted(submittedComplaint).catch(() => {})
      }
    } catch {
      setErrorMessage('Failed to submit complaint. Please try again.')
    } finally {
      submissionInProgressRef.current = false
      setLoading(false)
    }
  }

  let handleConfirmSubmission = (event) => {
    setIsSubmitConfirmationOpen(false)
    handleSubmit(event)
  }

  let handleFormSubmit = (event) => {
    event.preventDefault()

    if (currentStep !== 4) {
      return
    }

    handleOpenSubmitConfirmation()
  }

  let renderCurrentStep = () => {
    if (currentStep === 1) {
      return (
        <ComplaintCategory
          category={category}
          onCategoryChange={handleCategoryChange}
          errorMessage={categoryError}
        />
      )
    }

    if (currentStep === 2) {
      return (
        <ComplaintDetails
          title={title}
          description={description}
          priority={priority}
          evidenceImages={evidenceImages}
          errors={detailsErrors}
          onTitleChange={handleTitleChange}
          onDescriptionChange={handleDescriptionChange}
          onPriorityChange={handlePriorityChange}
          onEvidenceFilesSelected={handleEvidenceFilesSelected}
          onEvidenceRemove={handleEvidenceRemove}
        />
      )
    }

    if (currentStep === 3) {
      return (
        <ComplaintLocation
          location={location}
          latitude={latitude}
          longitude={longitude}
          errorMessage={locationError}
          onLocationChange={handleLocationChange}
          onLocationSelect={handleLocationSelect}
        />
      )
    }

    return (
      <ComplaintReview
        category={category}
        title={title}
        description={description}
        priority={priority}
        location={location}
        latitude={latitude}
        longitude={longitude}
        evidenceImages={evidenceImages}
      />
    )
  }

  return (
    <main className="complaint-form-page">
      <section className="complaint-form-card">
        <h1>Submit a Complaint</h1>

        <ol
          className="complaint-form-steps"
          aria-label="Complaint submission steps"
        >
          {wizardSteps.map((step) => {
            let isActive = step.number === currentStep
            let isCompleted = step.number < currentStep
            let stepClassName = 'complaint-form-step'

            if (isActive) {
              stepClassName = `${stepClassName} active`
            } else if (isCompleted) {
              stepClassName = `${stepClassName} completed`
            }

            return (
              <li
                key={step.number}
                className={stepClassName}
                aria-current={isActive ? 'step' : undefined}
              >
                <span className="complaint-form-step-number">
                  {step.number}
                </span>
                <span className="complaint-form-step-label">
                  {step.title}
                </span>
              </li>
            )
          })}
        </ol>

        <p className="complaint-form-progress" role="status">
          Step {currentStep} of {wizardSteps.length}
        </p>

        <form className="complaint-form" onSubmit={handleFormSubmit}>
          {renderCurrentStep()}

          {loading && (
            <p className="complaint-form-status" role="status">
              Submitting complaint...
            </p>
          )}
          {errorMessage && (
            <p className="complaint-form-error" role="alert">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p className="complaint-form-success" role="status">
              {successMessage}
            </p>
          )}

          <div className="complaint-form-actions">
            <Button
              variant="secondary"
              onClick={handlePrevious}
              disabled={currentStep === 1 || loading}
            >
              Previous
            </Button>
            {currentStep === 4 ? (
              <Button
                onClick={handleOpenSubmitConfirmation}
                disabled={loading}
              >
                Submit Complaint
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={currentStep >= 4 || loading}
              >
                Next
              </Button>
            )}
          </div>

          <p className="complaint-form-attribution">
            Address lookup by{' '}
            <a
              href={NOMINATIM_ATTRIBUTION.serviceUrl}
              target="_blank"
              rel="noreferrer"
            >
              {NOMINATIM_ATTRIBUTION.serviceName}
            </a>
            . Data &copy;{' '}
            <a
              href={NOMINATIM_ATTRIBUTION.dataUrl}
              target="_blank"
              rel="noreferrer"
            >
              {NOMINATIM_ATTRIBUTION.dataName}
            </a>
            .
          </p>
        </form>
      </section>

      <Modal
        isOpen={isSubmitConfirmationOpen}
        title="Confirm Complaint Submission"
        onClose={handleCancelConfirmation}
      >
        <p className="complaint-form-confirm-message">
          Are you sure you want to submit this complaint? Confirming will send
          the complaint for review.
        </p>
        <div className="complaint-form-confirm-actions">
          <Button
            variant="secondary"
            onClick={handleCancelConfirmation}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button onClick={handleConfirmSubmission} disabled={loading}>
            Confirm
          </Button>
        </div>
      </Modal>
    </main>
  )
}

function ComplaintForm() {
  let { user } = useContext(AuthContext)
  let userKey = user && user.id != null ? String(user.id).trim() : ''

  return <ComplaintFormWizard key={userKey} user={user} />
}

export default ComplaintForm
