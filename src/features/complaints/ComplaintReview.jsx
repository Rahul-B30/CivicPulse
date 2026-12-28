import '../../css/ComplaintReview.css'

function hasText(value) {
  return typeof value === 'string' && value.trim() !== ''
}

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

function ComplaintReview({
  category,
  title,
  description,
  priority,
  location,
  latitude,
  longitude,
  evidenceImages = [],
}) {
  let reviewCategory = hasText(category) ? category.trim() : ''
  let reviewTitle = hasText(title) ? title.trim() : ''
  let reviewDescription = hasText(description) ? description.trim() : ''
  let reviewPriority = hasText(priority) ? priority.trim() : ''
  let reviewLocation = hasText(location) ? location.trim() : ''
  let hasCoordinates = hasValidCoordinates(latitude, longitude)
  let hasAddress = reviewLocation !== ''
  let hasMissingRequiredInfo =
    !reviewCategory ||
    !reviewTitle ||
    !reviewDescription ||
    !reviewPriority ||
    (!hasAddress && !hasCoordinates)
  let validEvidenceImages = Array.isArray(evidenceImages)
    ? evidenceImages.filter((image) => {
        return (
          image &&
          typeof image.previewUrl === 'string' &&
          image.previewUrl.trim() !== '' &&
          image.file &&
          typeof image.file.name === 'string' &&
          image.file.name.trim() !== ''
        )
      })
    : []

  return (
    <section className="complaint-review" aria-label="Complaint review">
      {hasMissingRequiredInfo && (
        <p className="complaint-review-warning" role="status">
          Some required information is missing. Go back to complete the
          previous steps.
        </p>
      )}

      <div className="complaint-review-section">
        <h2>Category</h2>
        {reviewCategory ? (
          <p className="complaint-review-value">{reviewCategory}</p>
        ) : (
          <p className="complaint-review-empty">
            No category has been selected.
          </p>
        )}
      </div>

      <div className="complaint-review-section">
        <h2>Issue Details</h2>
        <dl className="complaint-review-list">
          <div className="complaint-review-row">
            <dt>Title</dt>
            <dd>
              {reviewTitle ? (
                reviewTitle
              ) : (
                <span className="complaint-review-empty">
                  No complaint title has been provided.
                </span>
              )}
            </dd>
          </div>
          <div className="complaint-review-row">
            <dt>Description</dt>
            <dd className="complaint-review-description">
              {reviewDescription ? (
                reviewDescription
              ) : (
                <span className="complaint-review-empty">
                  No description has been provided.
                </span>
              )}
            </dd>
          </div>
          <div className="complaint-review-row">
            <dt>Priority</dt>
            <dd>
              {reviewPriority ? (
                reviewPriority
              ) : (
                <span className="complaint-review-empty">
                  No priority has been selected.
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="complaint-review-section">
        <h2>Location</h2>
        {hasAddress || hasCoordinates ? (
          <dl className="complaint-review-list">
            <div className="complaint-review-row">
              <dt>Address</dt>
              <dd>
                {hasAddress ? (
                  reviewLocation
                ) : (
                  <span className="complaint-review-empty">
                    No address has been provided.
                  </span>
                )}
              </dd>
            </div>
            <div className="complaint-review-row">
              <dt>Coordinates</dt>
              <dd>
                {hasCoordinates ? (
                  `${latitude}, ${longitude}`
                ) : (
                  <span className="complaint-review-empty">
                    No coordinates have been provided.
                  </span>
                )}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="complaint-review-empty">
            No location has been provided.
          </p>
        )}
      </div>

      <div className="complaint-review-section">
        <h2>Evidence Images</h2>
        {validEvidenceImages.length > 0 ? (
          <>
            <p className="complaint-review-evidence-count">
              Attached images: {validEvidenceImages.length}
            </p>
            <ul className="complaint-review-evidence-list">
              {validEvidenceImages.map((image) => (
                <li
                  key={image.id || image.previewUrl}
                  className="complaint-review-evidence-item"
                >
                  <img
                    className="complaint-review-thumbnail"
                    src={image.previewUrl}
                    alt={`Preview of ${image.file.name}`}
                  />
                  <p className="complaint-review-evidence-name">
                    {image.file.name}
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="complaint-review-empty">
            No evidence images have been attached.
          </p>
        )}
      </div>
    </section>
  )
}

export default ComplaintReview
