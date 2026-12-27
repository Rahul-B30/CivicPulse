import Button from '../common/Button'
import '../../css/AnalyticsCsvExport.css'

let csvHeaders = [
  'Complaint ID',
  'Title',
  'Category',
  'Description',
  'Priority',
  'Status',
  'Location',
  'Latitude',
  'Longitude',
  'Assigned To',
  'Votes',
  'Created At',
]

function escapeCsvValue(value) {
  let text = value == null ? '' : String(value)

  if (/^[=+\-@]/.test(text)) {
    text = `'${text}`
  }

  let escapedText = text.replace(/"/g, '""')

  return `"${escapedText}"`
}

function buildCsvContent(complaints) {
  let headerLine = csvHeaders
    .map((header) => escapeCsvValue(header))
    .join(',')
  let rowLines = complaints.map((complaint) =>
    [
      complaint?.id,
      complaint?.title,
      complaint?.category,
      complaint?.description,
      complaint?.priority,
      complaint?.status,
      complaint?.location,
      complaint?.latitude,
      complaint?.longitude,
      complaint?.assignedTo,
      complaint?.votes,
      complaint?.createdAt,
    ]
      .map((value) => escapeCsvValue(value))
      .join(','),
  )

  return `\uFEFF${[headerLine, ...rowLines].join('\r\n')}`
}

function AnalyticsCsvExport({ complaints, disabled }) {
  let complaintList = Array.isArray(complaints) ? complaints : []
  let isDisabled = Boolean(disabled) || complaintList.length === 0

  let handleExport = () => {
    if (isDisabled) {
      return
    }

    let csvContent = buildCsvContent(complaintList)
    let csvBlob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8',
    })
    let downloadUrl = URL.createObjectURL(csvBlob)
    let link = document.createElement('a')

    link.href = downloadUrl
    link.download = 'civicpulse-complaints.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(downloadUrl)
  }

  return (
    <div className="analytics-csv-export">
      <Button
        type="button"
        variant="secondary"
        onClick={handleExport}
        disabled={isDisabled}
      >
        Export CSV
      </Button>
    </div>
  )
}

export default AnalyticsCsvExport
