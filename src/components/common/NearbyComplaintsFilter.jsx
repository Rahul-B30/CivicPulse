import '../../css/NearbyComplaintsFilter.css'

function NearbyComplaintsFilter({
  showNearby,
  onNearbyChange,
  disabled = false,
}) {
  let handleClick = () => {
    if (onNearbyChange) {
      onNearbyChange(!showNearby)
    }
  }

  return (
    <div className="nearby-complaints-filter">
      <button
        type="button"
        className="nearby-complaints-filter-button"
        onClick={handleClick}
        disabled={disabled}
      >
        {showNearby
          ? 'Show All Complaints'
          : 'Show Nearby Complaints (10 km)'}
      </button>
    </div>
  )
}

export default NearbyComplaintsFilter
