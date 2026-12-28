import LocationPicker from '../../components/forms/LocationPicker'
import '../../css/ComplaintLocation.css'

function ComplaintLocation({
  location,
  latitude,
  longitude,
  errorMessage = '',
  onLocationChange,
  onLocationSelect,
}) {
  let errorId = 'location-error'
  let hasError = Boolean(errorMessage)
  let hasAddress = Boolean(location && location.trim())
  let hasCoordinates =
    latitude !== null &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== undefined &&
    String(latitude).trim() !== '' &&
    String(longitude).trim() !== ''

  let handleLocationChange = (event) => {
    onLocationChange(event.target.value)
  }

  return (
    <section className="complaint-location" aria-label="Complaint location">
      <div className="complaint-location-group">
        <label className="complaint-location-label" htmlFor="location">
          Location / Address
        </label>
        <input
          id="location"
          className="complaint-location-field"
          type="text"
          name="location"
          value={location}
          onChange={handleLocationChange}
          placeholder="Enter the location or address of the issue"
          required
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
        />
        {hasError && (
          <p id={errorId} className="complaint-location-error" role="alert">
            {errorMessage}
          </p>
        )}
      </div>

      <div className="complaint-location-detection">
        <LocationPicker onLocationSelect={onLocationSelect} />
      </div>

      {(hasAddress || hasCoordinates) && (
        <div className="complaint-location-selected">
          <p className="complaint-location-selected-title">Selected Location</p>
          {hasAddress && (
            <p className="complaint-location-selected-line">
              <strong>Address:</strong> {location.trim()}
            </p>
          )}
          {hasCoordinates && (
            <p className="complaint-location-selected-line">
              <strong>Coordinates:</strong> {latitude}, {longitude}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

export default ComplaintLocation
