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
              stroke="lightgray"
              vertical={false}
            />
            <XAxis
              dataKey="category"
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
              labelFormatter={(label) => `Category: ${label}`}
              formatter={(value) => [value, 'Complaints']}
            />
            <Bar dataKey="count" name="Complaints" fill="blue" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export default ComplaintCategoryBreakdown
