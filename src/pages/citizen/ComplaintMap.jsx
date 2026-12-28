import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import markerIconUrl from 'leaflet/dist/images/marker-icon.png'
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png'
import 'leaflet/dist/leaflet.css'
import api from '../../services/api.js'
import MapStatusFilter from '../../components/common/MapStatusFilter'
import CurrentLocationButton from '../../components/common/CurrentLocationButton'
import NearbyComplaintsFilter from '../../components/common/NearbyComplaintsFilter'
import '../../css/ComplaintMap.css'

let hyderabadPosition = [17.385, 78.4867]
let hyderabadZoom = 13
let mapMarkerIcon = L.icon({
  iconUrl: markerIconUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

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

function calculateDistanceKm(latitude1, longitude1, latitude2, longitude2) {
  let earthRadiusKm = 6371
  let latitudeDifference = ((latitude2 - latitude1) * Math.PI) / 180
  let longitudeDifference = ((longitude2 - longitude1) * Math.PI) / 180
  let firstLatitude = (latitude1 * Math.PI) / 180
  let secondLatitude = (latitude2 * Math.PI) / 180

  let haversine =
    Math.sin(latitudeDifference / 2) * Math.sin(latitudeDifference / 2) +
    Math.sin(longitudeDifference / 2) *
      Math.sin(longitudeDifference / 2) *
      Math.cos(firstLatitude) *
      Math.cos(secondLatitude)

  let centralAngle =
    2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))

  return earthRadiusKm * centralAngle
}

function MapViewUpdater({ complaints, currentPosition, showNearby }) {
  let map = useMap()

  useEffect(() => {
    let currentMapPosition = currentPosition
      ? getComplaintPosition(currentPosition)
      : null

    if (currentMapPosition) {
      map.setView(currentMapPosition, 15)
      return
    }

    let validPositions = (Array.isArray(complaints) ? complaints : [])
      .map((complaint) => getComplaintPosition(complaint))
      .filter((position) => position !== null)

    let positionsToFit = currentMapPosition
      ? [currentMapPosition, ...validPositions]
      : validPositions

    if (showNearby) {
      if (positionsToFit.length > 1) {
        map.fitBounds(positionsToFit, {
          padding: [40, 40],
          maxZoom: 15,
        })
      } else if (positionsToFit.length === 1) {
        map.setView(positionsToFit[0], 15)
      }
      return
    }

    if (validPositions.length === 0) {
      if (currentMapPosition) {
        map.setView(currentMapPosition, 15)
      }
      return
    }

    if (validPositions.length === 1 && !currentMapPosition) {
      map.setView(validPositions[0], 14)
      return
    }

    map.fitBounds(positionsToFit, {
      padding: [40, 40],
      maxZoom: 13,
    })
  }, [map, complaints, currentPosition, showNearby])

  return null
}

function ComplaintMap() {
  let [complaints, setComplaints] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let [selectedStatus, setSelectedStatus] = useState('all')
  let [currentPosition, setCurrentPosition] = useState(null)
  let [showNearby, setShowNearby] = useState(false)
  let [nearbyMessage, setNearbyMessage] = useState('')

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

  let statusFilteredComplaints = complaintsWithLocations.filter((item) => {
    if (selectedStatus === 'all') {
      return true
    }

    return (
      normalizeStatus(item.complaint.status) ===
      normalizeStatus(selectedStatus)
    )
  })

  let currentLocationPosition = currentPosition
    ? getComplaintPosition(currentPosition)
    : null

  let filteredComplaints = statusFilteredComplaints.filter((item) => {
    if (!showNearby || !currentLocationPosition) {
      return true
    }

    let distanceKm = calculateDistanceKm(
      currentLocationPosition[0],
      currentLocationPosition[1],
      item.position[0],
      item.position[1],
    )

    return distanceKm <= 10
  })

  let handleLocationSelect = (coordinates) => {
    setCurrentPosition({
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
    })
    setNearbyMessage('')
  }

  let handleNearbyChange = (nextShowNearby) => {
    if (nextShowNearby && !currentLocationPosition) {
      setShowNearby(false)
      setNearbyMessage(
        'Please select your current location first to show nearby complaints.',
      )
      return
    }

    setNearbyMessage('')
    setShowNearby(nextShowNearby)
  }

  let filteredComplaintRecords = filteredComplaints.map((item) => {
    return item.complaint
  })

  return (
    <section className="complaint-map-page">
      <header className="complaint-map-header">
        <h1>City Complaint Map</h1>
        <p className="complaint-map-description">
          Explore reported issues across different locations and find complaints near you.
        </p>
      </header>

      <MapStatusFilter
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
      />

      <CurrentLocationButton onLocationSelect={handleLocationSelect} />

      <NearbyComplaintsFilter
        showNearby={showNearby}
        onNearbyChange={handleNearbyChange}
        disabled={loading}
      />

      {nearbyMessage && (
        <p className="complaint-map-empty" role="alert">
          {nearbyMessage}
        </p>
      )}

      {loading && (
        <p className="complaint-map-status" role="status">
          Loading complaints...
        </p>
      )}

      {!loading && error && (
        <p className="complaint-map-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && complaints.length === 0 && (
        <p className="complaint-map-empty" role="status">
          No complaints have been reported yet.
        </p>
      )}

      {!loading &&
        !error &&
        complaints.length > 0 &&
        complaintsWithLocations.length === 0 && (
          <p className="complaint-map-empty" role="status">
            No complaints have valid location coordinates to display on the
            map.
          </p>
        )}

      {!loading &&
        !error &&
        complaintsWithLocations.length > 0 &&
        statusFilteredComplaints.length === 0 && (
          <p className="complaint-map-empty" role="status">
            No complaints found for this status.
          </p>
        )}

      {!loading &&
        !error &&
        statusFilteredComplaints.length > 0 &&
        showNearby &&
        currentLocationPosition &&
        filteredComplaints.length === 0 && (
          <p className="complaint-map-empty" role="status">
            No complaints found within 10 km of your current location.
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

          <MapViewUpdater
            complaints={filteredComplaintRecords}
            currentPosition={currentPosition}
            showNearby={showNearby}
          />

          {filteredComplaints.map((item, index) => (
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

          {currentLocationPosition && (
            <Marker
              position={currentLocationPosition}
              icon={mapMarkerIcon}
              zIndexOffset={-100}
            >
              <Popup>Your Current Location</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </section>
  )
}

export default ComplaintMap
