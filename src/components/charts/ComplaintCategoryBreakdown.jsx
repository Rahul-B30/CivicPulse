import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Card from '../common/Card'
import '../../css/ComplaintCategoryBreakdown.css'

function ComplaintCategoryBreakdown({ complaints }) {
  let complaintList = Array.isArray(complaints) ? complaints : []
  let categoryCounts = {}
  let categoryLabels = {}

  complaintList.forEach((complaint) => {
    let rawCategory =
      complaint && complaint.category != null
        ? String(complaint.category).trim()
        : ''
    let normalizedCategory =
      rawCategory === '' ? 'uncategorized' : rawCategory.toLowerCase()

    if (!categoryLabels[normalizedCategory]) {
      categoryLabels[normalizedCategory] =
        normalizedCategory === 'uncategorized'
          ? 'Uncategorized'
          : rawCategory
    }

    categoryCounts[normalizedCategory] =
      (categoryCounts[normalizedCategory] || 0) + 1
  })

  let categoryData = Object.keys(categoryCounts).map((categoryKey) => ({
    category: categoryLabels[categoryKey],
    count: categoryCounts[categoryKey],
  }))

  if (categoryData.length === 0) {
    return (
      <Card
        title="Complaints by Category"
        className="complaint-category-breakdown"
      >
        <p className="complaint-category-breakdown-empty">
          No complaints are available for a category breakdown yet.
        </p>
      </Card>
    )
  }

  return (
    <Card
      title="Complaints by Category"
      className="complaint-category-breakdown"
    >
      <div className="complaint-category-breakdown-chart">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={categoryData}
            margin={{ top: 12, right: 16, bottom: 8, left: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-border)"
              vertical={false}
            />
            <XAxis
              dataKey="category"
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
              labelFormatter={(label) => `Category: ${label}`}
              formatter={(value) => [value, 'Complaints']}
            />
            <Bar
              dataKey="count"
              name="Complaints"
              fill="var(--color-chart-primary)"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export default ComplaintCategoryBreakdown
