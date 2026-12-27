import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Card from '../common/Card'
import '../../css/MonthlyComplaintReport.css'

let monthNames = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function MonthlyComplaintReport({ complaints }) {
  let complaintList = Array.isArray(complaints) ? complaints : []
  let monthCounts = {}

  complaintList.forEach((complaint) => {
    if (!complaint || complaint.createdAt == null) {
      return
    }

    let parsedDate = new Date(String(complaint.createdAt))

    if (Number.isNaN(parsedDate.getTime())) {
      return
    }

    let year = parsedDate.getFullYear()
    let monthIndex = parsedDate.getMonth()
    let monthNumber = String(monthIndex + 1).padStart(2, '0')
    let monthKey = `${year}-${monthNumber}`

    if (!monthCounts[monthKey]) {
      monthCounts[monthKey] = {
        monthKey: monthKey,
        monthLabel: `${monthNames[monthIndex]} ${year}`,
        reported: 0,
        inProgress: 0,
        resolved: 0,
      }
    }

    let normalizedStatus = normalizeStatus(complaint.status)

    if (normalizedStatus === 'reported') {
      monthCounts[monthKey].reported += 1
    }

    if (normalizedStatus === 'in progress') {
      monthCounts[monthKey].inProgress += 1
    }

    if (normalizedStatus === 'resolved') {
      monthCounts[monthKey].resolved += 1
    }
  })

  let monthlyData = Object.keys(monthCounts)
    .sort((firstKey, secondKey) => firstKey.localeCompare(secondKey))
    .map((monthKey) => monthCounts[monthKey])

  if (monthlyData.length === 0) {
    return (
      <Card
        title="Monthly Complaint Reports"
        className="monthly-complaint-report"
      >
        <p className="monthly-complaint-report-empty">
          No complaints are available for a monthly report yet.
        </p>
      </Card>
    )
  }

  return (
    <Card
      title="Monthly Complaint Reports"
      className="monthly-complaint-report"
    >
      <div className="monthly-complaint-report-chart">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={monthlyData}
            margin={{ top: 12, right: 16, bottom: 8, left: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="lightgray"
              vertical={false}
            />
            <XAxis
              dataKey="monthLabel"
              stroke="gray"
              tick={{ fill: 'black', fontSize: 12 }}
            />
            <YAxis
              allowDecimals={false}
              stroke="gray"
              tick={{ fill: 'black', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: 'whitesmoke' }}
              labelFormatter={(label) => `Month: ${label}`}
              formatter={(value, name) => [value, name]}
            />
            <Legend />
            <Bar dataKey="reported" name="Reported" fill="blue" />
            <Bar dataKey="inProgress" name="In Progress" fill="orange" />
            <Bar dataKey="resolved" name="Resolved" fill="green" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export default MonthlyComplaintReport
