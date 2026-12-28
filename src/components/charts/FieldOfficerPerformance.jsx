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
import '../../css/FieldOfficerPerformance.css'

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function OfficerPerformanceTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  let officer = payload[0].payload
  let resolutionLabel =
    officer.totalAssigned === 0
      ? 'N/A'
      : `${officer.resolutionRate}%`

  return (
    <div className="field-officer-performance-tooltip">
      <p>
        <strong>{officer.name}</strong>
      </p>
      <p>Total Assigned: {officer.totalAssigned}</p>
      <p>Resolved: {officer.resolvedComplaints}</p>
      <p>Pending: {officer.pendingComplaints}</p>
      <p>Resolution: {resolutionLabel}</p>
    </div>
  )
}

function FieldOfficerPerformance({ complaints, officers }) {
  let complaintList = Array.isArray(complaints) ? complaints : []
  let officerList = Array.isArray(officers) ? officers : []

  if (officerList.length === 0) {
    return (
      <Card
        title="Field Officer Performance"
        className="field-officer-performance"
      >
        <p className="field-officer-performance-empty">
          No field officers are available for a performance breakdown yet.
        </p>
      </Card>
    )
  }

  let officerData = officerList.map((officer, index) => {
    let assignedComplaints = complaintList.filter(
      (complaint) =>
        complaint &&
        complaint.assignedTo != null &&
        complaint.assignedTo !== '' &&
        String(complaint.assignedTo) === String(officer?.id),
    )
    let totalAssigned = assignedComplaints.length
    let resolvedComplaints = assignedComplaints.filter(
      (complaint) => normalizeStatus(complaint.status) === 'resolved',
    ).length
    let pendingComplaints = totalAssigned - resolvedComplaints
    let resolutionRate =
      totalAssigned === 0
        ? null
        : Math.round((resolvedComplaints / totalAssigned) * 100)

    return {
      id: officer?.id != null ? String(officer.id) : `officer-${index}`,
      name: officer?.name || 'Unnamed Officer',
      totalAssigned: totalAssigned,
      resolvedComplaints: resolvedComplaints,
      pendingComplaints: pendingComplaints,
      resolutionRate: resolutionRate,
    }
  })

  return (
    <Card
      title="Field Officer Performance"
      className="field-officer-performance"
    >
      <div className="field-officer-performance-chart">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={officerData}
            margin={{ top: 12, right: 16, bottom: 8, left: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-border)"
              vertical={false}
            />
            <XAxis
              dataKey="name"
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
              content={<OfficerPerformanceTooltip />}
            />
            <Legend />
            <Bar
              dataKey="resolvedComplaints"
              name="Resolved"
              fill="var(--color-chart-success)"
            />
            <Bar
              dataKey="pendingComplaints"
              name="Pending"
              fill="var(--color-chart-secondary)"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ul className="field-officer-performance-list">
        {officerData.map((officer) => (
          <li
            key={officer.id}
            className="field-officer-performance-list-item"
          >
            <strong>{officer.name}</strong>
            <span>Assigned: {officer.totalAssigned}</span>
            <span>Resolved: {officer.resolvedComplaints}</span>
            <span>Pending: {officer.pendingComplaints}</span>
            <span>
              Resolution:{' '}
              {officer.resolutionRate === null
                ? 'N/A'
                : `${officer.resolutionRate}%`}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default FieldOfficerPerformance
