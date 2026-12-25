import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import markerIconUrl from 'leaflet/dist/images/marker-icon.png'
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png'
import 'leaflet/dist/leaflet.css'
import api from '../../services/api.js'
import '../../css/ComplaintMap.css'

let hyderabadPosition = [17.385, 78.4867]
let hyderabadZoom = 13
let mapMarkerIcon = L.icon({
  iconUrl: markerIconUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function parseCoordinate(value) {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value === 'string' && value.trim() === '') {
    return null
  }

  let numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue : null
}

function getComplaintPosition(complaint) {
  let latitude = parseCoordinate(complaint.latitude)
  let longitude = parseCoordinate(complaint.longitude)

  if (latitude === null || longitude === null) {
    return null
  }

  if (latitude < -90 || latitude > 90) {
    return null
  }

  if (longitude < -180 || longitude > 180) {
    return null
  }

  return [latitude, longitude]
}

function ComplaintMap() {
  let [complaints, setComplaints] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/complaints')
      .then((response) => {
        let complaintData = Array.isArray(response.data) ? response.data : []
        setComplaints(complaintData)
        setError('')
        setLoading(false)
      })
      .catch(() => {
        setComplaints([])
        setError('Unable to load complaint locations. Please try again later.')
        setLoading(false)
      })
  }, [])

  let complaintsWithLocations = complaints
    .map((complaint) => {
      return {
        complaint: complaint,
        position: getComplaintPosition(complaint),
      }
    })
    .filter((item) => item.position !== null)

  return (
    <section className="complaint-map-page">
      <header className="complaint-map-header">
        <h1>City Complaint Map</h1>
        <p className="complaint-map-description">
          Explore complaints across Hyderabad and see where issues are being
          reported.
        </p>
      </header>

      {loading && (
        <p className="complaint-map-status">Loading complaints...</p>
      )}

      {!loading && error && (
        <p className="complaint-map-error">{error}</p>
      )}

      {!loading && !error && complaints.length === 0 && (
        <p className="complaint-map-empty">
          No complaints have been reported yet.
        </p>
      )}

      {!loading &&
        !error &&
        complaints.length > 0 &&
        complaintsWithLocations.length === 0 && (
          <p className="complaint-map-empty">
            No complaints have valid location coordinates to display on the
            map.
          </p>
        )}

      <div className="complaint-map-container">
        <MapContainer
          center={hyderabadPosition}
          zoom={hyderabadZoom}
          scrollWheelZoom={false}
          className="complaint-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {complaintsWithLocations.map((item, index) => (
            <Marker
              key={item.complaint.id || index}
              position={item.position}
              icon={mapMarkerIcon}
            >
              <Popup>
                <div className="complaint-map-popup">
                  <h3>{item.complaint.title}</h3>
                  <p>
                    <strong>Category:</strong>{' '}
                    {item.complaint.category || 'Not provided'}
                  </p>
                  <p>
                    <strong>Status:</strong>{' '}
                    {item.complaint.status || 'Not provided'}
                  </p>
                  <p>
                    <strong>Priority:</strong>{' '}
                    {item.complaint.priority || 'Not provided'}
                  </p>
                  {item.complaint.location && (
                    <p>
                      <strong>Location:</strong> {item.complaint.location}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </section>
  )
}

export default ComplaintMap
