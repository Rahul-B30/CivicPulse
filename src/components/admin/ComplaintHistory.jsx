import { useState } from 'react'
import '../../css/ComplaintHistory.css'

function getHistorySortTime(record) {
  if (!record) {
    return 0
  }

  let timestampValue =
    record.timestamp != null ? String(record.timestamp).trim() : ''
  let dateValue = record.date != null ? String(record.date).trim() : ''
  let candidateValue = timestampValue || dateValue

  if (candidateValue === '') {
    return 0
  }

  let parsedTime = Date.parse(candidateValue)

  return Number.isNaN(parsedTime) ? 0 : parsedTime
}

function getHistoryDateTimeLabel(record) {
  if (!record) {
    return ''
  }

  let timestampValue =
    record.timestamp != null ? String(record.timestamp).trim() : ''

  if (timestampValue !== '') {
    let parsedTimestamp = new Date(timestampValue)

    if (!Number.isNaN(parsedTimestamp.getTime())) {
      return parsedTimestamp.toLocaleString()
    }
  }

  let dateValue = record.date != null ? String(record.date).trim() : ''

  if (dateValue !== '') {
    return dateValue
  }

  return ''
}

function getHistoryActionLabel(record) {
  if (
    record &&
    record.action != null &&
    String(record.action).trim() !== ''
  ) {
    return String(record.action).trim()
  }

  return 'Complaint updated'
}

function getHistoryDescriptionLabel(record) {
  if (
    record &&
    record.description != null &&
    String(record.description).trim() !== ''
  ) {
    return String(record.description).trim()
  }

  return 'No description provided.'
}

function getHistoryAdminLabel(record) {
  if (
    record &&
    record.userName != null &&
    String(record.userName).trim() !== ''
  ) {
    return String(record.userName).trim()
  }

  if (
    record &&
    record.userEmail != null &&
    String(record.userEmail).trim() !== ''
  ) {
    return String(record.userEmail).trim()
  }

  return 'Unknown Admin'
}

function ComplaintHistory({ complaintId, historyLogs }) {
  let [isExpanded, setIsExpanded] = useState(false)
  let complaintKey = complaintId != null ? String(complaintId).trim() : ''
  let logList = Array.isArray(historyLogs) ? historyLogs : []
  let matchingLogs =
    complaintKey === ''
      ? []
      : logList.filter(
          (record) =>
            record != null &&
            record.complaintId != null &&
            String(record.complaintId) === complaintKey &&
            record.audience === 'admin',
        )
  let sortedLogs = matchingLogs
    .slice()
    .sort(
      (firstRecord, secondRecord) =>
        getHistorySortTime(secondRecord) -
        getHistorySortTime(firstRecord),
    )
  let historyCount = sortedLogs.length
  let toggleLabel = isExpanded ? 'Hide History' : 'Show History'

  let handleToggleHistory = () => {
    setIsExpanded((currentExpanded) => !currentExpanded)
  }

  return (
    <section className="complaint-history">
      <button
        type="button"
        className="complaint-history-toggle"
        onClick={handleToggleHistory}
        aria-expanded={isExpanded}
      >
        {toggleLabel} ({historyCount})
      </button>

      {isExpanded && (
        <div className="complaint-history-panel">
          {historyCount === 0 && (
            <p className="complaint-history-empty">
              No administrator history for this complaint yet.
            </p>
          )}

          {historyCount > 0 && (
            <ul className="complaint-history-list">
              {sortedLogs.map((record, index) => {
                let recordKey =
                  record.id != null
                    ? String(record.id)
                    : `history-entry-${index}`
                let actionLabel = getHistoryActionLabel(record)
                let descriptionLabel =
                  getHistoryDescriptionLabel(record)
                let adminLabel = getHistoryAdminLabel(record)
                let dateTimeLabel = getHistoryDateTimeLabel(record)
                let metaLabel =
                  dateTimeLabel !== ''
                    ? `${adminLabel} · ${dateTimeLabel}`
                    : adminLabel

                return (
                  <li key={recordKey} className="complaint-history-entry">
                    <p className="complaint-history-entry-action">
                      {actionLabel}
                    </p>
                    <p className="complaint-history-entry-description">
                      {descriptionLabel}
                    </p>
                    <p className="complaint-history-entry-meta">
                      {metaLabel}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

export default ComplaintHistory
