import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import Card from '../common/Card'
import '../../css/ComplaintResolutionRate.css'

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function ComplaintResolutionRate({ complaints }) {
  let complaintList = Array.isArray(complaints) ? complaints : []
  let totalComplaints = complaintList.length
  let resolvedComplaints = complaintList.filter(
    (complaint) => normalizeStatus(complaint?.status) === 'resolved',
  ).length

  if (totalComplaints === 0) {
    return (
      <Card
        title="Complaint Resolution Rate"
        className="complaint-resolution-rate"
      >
        <p className="complaint-resolution-rate-empty">
          No complaints are available to calculate a resolution rate yet.
        </p>
      </Card>
    )
  }

  let notResolvedComplaints = totalComplaints - resolvedComplaints
  let resolutionRate = Math.round(
    (resolvedComplaints / totalComplaints) * 100,
  )
  let chartData = [
    { name: 'Resolved', value: resolvedComplaints },
    { name: 'Not Resolved', value: notResolvedComplaints },
  ]

  return (
    <Card
      title="Complaint Resolution Rate"
      className="complaint-resolution-rate"
    >
      <div className="complaint-resolution-rate-summary">
        <p className="complaint-resolution-rate-value">{resolutionRate}%</p>
        <p className="complaint-resolution-rate-supporting">
          {resolvedComplaints} of {totalComplaints} complaints resolved.
        </p>
      </div>

      <div className="complaint-resolution-rate-chart">
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius="60%"
              outerRadius="80%"
              paddingAngle={2}
            >
              <Cell fill="var(--color-chart-success)" />
              <Cell fill="var(--color-chart-track)" />
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text)',
              }}
              labelStyle={{ color: 'var(--color-text)' }}
              itemStyle={{ color: 'var(--color-text)' }}
              formatter={(value) => [value, 'Complaints']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export default ComplaintResolutionRate
