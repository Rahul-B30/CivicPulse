import '../../css/ComplaintCategory.css'

function ComplaintCategory({
  category,
  onCategoryChange,
  errorMessage = '',
}) {
  let errorId = 'category-error'
  let hasError = Boolean(errorMessage)

  let handleChange = (event) => {
    onCategoryChange(event.target.value)
  }

  return (
    <section className="complaint-category">
      <div className="complaint-category-group">
        <label className="complaint-category-label" htmlFor="category">
          Category
        </label>
        <select
          id="category"
          className="complaint-category-field"
          name="category"
          value={category}
          onChange={handleChange}
          required
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
        >
          <option value="">Select a category</option>
          <option value="Roads">Roads</option>
          <option value="Water">Water</option>
          <option value="Electricity">Electricity</option>
          <option value="Garbage">Garbage</option>
          <option value="Drainage">Drainage</option>
          <option value="Other">Other</option>
        </select>

        {hasError && (
          <p id={errorId} className="complaint-category-error" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    </section>
  )
}

export default ComplaintCategory
