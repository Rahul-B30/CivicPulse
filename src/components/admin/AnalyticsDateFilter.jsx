import Button from '../common/Button'
import Input from '../common/Input'
import '../../css/AnalyticsDateFilter.css'

function AnalyticsDateFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClear,
}) {
  let hasInvalidRange =
    startDate !== '' && endDate !== '' && startDate > endDate

  return (
    <section className="analytics-date-filter">
      <Input
        label="Start Date"
        type="date"
        name="analytics-start-date"
        value={startDate}
        onChange={onStartDateChange}
      />
      <Input
        label="End Date"
        type="date"
        name="analytics-end-date"
        value={endDate}
        onChange={onEndDateChange}
      />
      <Button
        type="button"
        variant="secondary"
        onClick={onClear}
      >
        Clear Filters
      </Button>

      {hasInvalidRange && (
        <p className="analytics-date-filter-error" role="alert">
          Start date cannot be after end date.
        </p>
      )}
    </section>
  )
}

export default AnalyticsDateFilter
