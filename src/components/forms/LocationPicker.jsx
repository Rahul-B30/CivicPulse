import { useState } from 'react'
import '../../css/LocationPicker.css'

function LocationPicker({ onLocationSelect }) {
  let [latitude, setLatitude] = useState(null)
  let [longitude, setLongitude] = useState(null)
  let [loading, setLoading] = useState(false)
  let [error, setError] = useState('')

  let handleGetLocation = () => {
    setError('')
    setLatitude(null)
    setLongitude(null)

    if (onLocationSelect) {
      onLocationSelect({
        latitude: null,
        longitude: null,
      })
    }

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.')
      return
    }

    setLoading(true)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        let latitudeValue = position.coords.latitude
        let longitudeValue = position.coords.longitude

        setLatitude(latitudeValue)
        setLongitude(longitudeValue)
        setLoading(false)
        setError('')

        if (onLocationSelect) {
          onLocationSelect({
            latitude: latitudeValue,
            longitude: longitudeValue,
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
    <section className="location-picker">
      <button
        type="button"
        className="location-picker-button"
        onClick={handleGetLocation}
        disabled={loading}
      >
        Get Current Location
      </button>

      {loading && (
        <p className="location-picker-loading" role="status">
          Getting your current location...
        </p>
      )}

      {error && (
        <p className="location-picker-error" role="alert">
          {error}
        </p>
      )}

      {latitude !== null && longitude !== null && (
        <div className="location-picker-coordinates" role="status">
          <p>
            Latitude: <strong>{latitude}</strong>
          </p>
          <p>
            Longitude: <strong>{longitude}</strong>
          </p>
        </div>
      )}
    </section>
  )
}

export default LocationPicker
