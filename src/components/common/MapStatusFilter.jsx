import '../../css/MapStatusFilter.css'

function MapStatusFilter({ selectedStatus = 'all', onStatusChange }) {
  let handleChange = (event) => {
    if (onStatusChange) {
      onStatusChange(event.target.value)
    }
  }

  return (
    <div className="map-status-filter">
      <label className="map-status-filter-label" htmlFor="mapStatusFilter">
        Status
      </label>
      <select
        id="mapStatusFilter"
        className="map-status-filter-select"
        value={selectedStatus}
        onChange={handleChange}
      >
        <option value="all">All Statuses</option>
        <option value="Reported">Reported</option>
        <option value="In Progress">In Progress</option>
        <option value="Resolved">Resolved</option>
        <option value="Rejected">Rejected</option>
      </select>
    </div>
  )
}

export default MapStatusFilter
