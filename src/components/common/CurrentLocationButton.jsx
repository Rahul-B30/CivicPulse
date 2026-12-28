import { useState } from 'react'
import '../../css/CurrentLocationButton.css'

function CurrentLocationButton({ onLocationSelect }) {
  let [loading, setLoading] = useState(false)
  let [error, setError] = useState('')

  let handleClick = () => {
    setError('')

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.')
      return
    }

    setLoading(true)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLoading(false)
        setError('')

        console.log(
          position.coords.latitude,
          position.coords.longitude,
        )

        if (onLocationSelect) {
          onLocationSelect({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        }
      },
      (positionError) => {
        let errorMessage = 'Unable to retrieve your location. Please try again.'

        if (positionError.code === 1) {
          errorMessage =
            'Location permission denied. Please allow location access and try again.'
        } else if (positionError.code === 2) {
          errorMessage = 'Location information is unavailable.'
        } else if (positionError.code === 3) {
          errorMessage = 'Location request timed out. Please try again.'
        }

        setError(errorMessage)
        setLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    )
  }

  return (
    <div className="current-location-button">
      <button
        type="button"
        className="current-location-button-action"
        onClick={handleClick}
        disabled={loading}
      >
        Show My Location
      </button>

      {loading && (
        <p className="current-location-button-status" role="status">
          Getting your current location...
        </p>
      )}

      {error && (
        <p className="current-location-button-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default CurrentLocationButton
