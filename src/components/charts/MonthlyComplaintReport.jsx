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
              stroke="var(--color-border)"
              vertical={false}
            />
            <XAxis
              dataKey="monthLabel"
              stroke="var(--color-border-strong)"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
            />
            <YAxis
              allowDecimals={false}
              stroke="var(--color-border-strong)"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: 'var(--color-tooltip-cursor)' }}
              contentStyle={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text)',
              }}
              labelStyle={{ color: 'var(--color-text)' }}
              itemStyle={{ color: 'var(--color-text)' }}
              labelFormatter={(label) => `Month: ${label}`}
              formatter={(value, name) => [value, name]}
            />
            <Legend />
            <Bar
              dataKey="reported"
              name="Reported"
              fill="var(--color-chart-primary)"
            />
            <Bar
              dataKey="inProgress"
              name="In Progress"
              fill="var(--color-chart-secondary)"
            />
            <Bar
              dataKey="resolved"
              name="Resolved"
              fill="var(--color-chart-success)"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export default MonthlyComplaintReport
