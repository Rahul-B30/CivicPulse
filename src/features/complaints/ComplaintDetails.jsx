import ImageUploadPreview from './ImageUploadPreview.jsx'
import '../../css/ComplaintDetails.css'

function ComplaintDetails({
  title,
  description,
  priority,
  evidenceImages = [],
  errors = {},
  onTitleChange,
  onDescriptionChange,
  onPriorityChange,
  onEvidenceFilesSelected,
  onEvidenceRemove,
}) {
  let titleError = errors.title || ''
  let descriptionError = errors.description || ''
  let priorityError = errors.priority || ''

  let handleTitleChange = (event) => {
    onTitleChange(event.target.value)
  }

  let handleDescriptionChange = (event) => {
    onDescriptionChange(event.target.value)
  }

  let handlePriorityChange = (event) => {
    onPriorityChange(event.target.value)
  }

  return (
    <section className="complaint-details-step" aria-label="Issue details">
      <div className="complaint-details-step-group">
        <label className="complaint-details-step-label" htmlFor="title">
          Complaint Title
        </label>
        <input
          id="title"
          className="complaint-details-step-field"
          type="text"
          name="title"
          value={title}
          onChange={handleTitleChange}
          placeholder="Enter a short title for your complaint"
          required
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? 'title-error' : undefined}
        />
        {titleError && (
          <p id="title-error" className="complaint-details-step-error" role="alert">
            {titleError}
          </p>
        )}
      </div>

      <div className="complaint-details-step-group">
        <label className="complaint-details-step-label" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          className="complaint-details-step-field"
          name="description"
          value={description}
          onChange={handleDescriptionChange}
          placeholder="Describe the issue in detail"
          rows="4"
          required
          aria-invalid={Boolean(descriptionError)}
          aria-describedby={descriptionError ? 'description-error' : undefined}
        ></textarea>
        {descriptionError && (
          <p
            id="description-error"
            className="complaint-details-step-error"
            role="alert"
          >
            {descriptionError}
          </p>
        )}
      </div>

      <ImageUploadPreview
        images={evidenceImages}
        onFilesSelected={onEvidenceFilesSelected}
        onRemoveImage={onEvidenceRemove}
      />

      <div className="complaint-details-step-group">
        <label className="complaint-details-step-label" htmlFor="priority">
          Priority
        </label>
        <select
          id="priority"
          className="complaint-details-step-field"
          name="priority"
          value={priority}
          onChange={handlePriorityChange}
          required
          aria-invalid={Boolean(priorityError)}
          aria-describedby={priorityError ? 'priority-error' : undefined}
        >
          <option value="">Select a priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        {priorityError && (
          <p id="priority-error" className="complaint-details-step-error" role="alert">
            {priorityError}
          </p>
        )}
      </div>
    </section>
  )
}

export default ComplaintDetails
