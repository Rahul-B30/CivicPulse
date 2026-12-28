import { useState } from 'react'
import '../../css/ImageUploadPreview.css'

let ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]
let MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024

function formatFileSize(sizeInBytes) {
  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`
  }

  if (sizeInBytes < 1024 * 1024) {
    return `${(sizeInBytes / 1024).toFixed(1)} KB`
  }

  return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`
}

function getFileTypeLabel(fileType) {
  let normalizedType = String(fileType || '')
    .replace('image/', '')
    .toUpperCase()

  return normalizedType || 'Image'
}

function ImageUploadPreview({
  images = [],
  onFilesSelected,
  onRemoveImage,
}) {
  let [validationError, setValidationError] = useState('')
  let errorId = 'evidence-upload-error'
  let helpId = 'evidence-upload-help'

  let handleFileChange = (event) => {
    let selectedFiles = Array.from(event.target.files || [])
    event.target.value = ''

    if (selectedFiles.length === 0) {
      setValidationError('Please select at least one image file.')
      return
    }

    let validFiles = []
    let invalidMessages = []

    selectedFiles.forEach((file) => {
      let fileType = String(file.type || '').toLowerCase()

      if (!ACCEPTED_IMAGE_TYPES.includes(fileType)) {
        invalidMessages.push(
          `${file.name}: Unsupported file type. Use JPG, PNG, WebP, or GIF.`,
        )
        return
      }

      if (file.size === 0) {
        invalidMessages.push(`${file.name}: File is empty.`)
        return
      }

      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        invalidMessages.push(
          `${file.name}: File exceeds the 5 MB size limit.`,
        )
        return
      }

      validFiles.push(file)
    })

    if (invalidMessages.length > 0) {
      setValidationError(invalidMessages.join(' '))
    } else {
      setValidationError('')
    }

    if (validFiles.length > 0 && onFilesSelected) {
      onFilesSelected(validFiles)
    }
  }

  let handleRemoveImage = (imageId) => {
    if (onRemoveImage) {
      onRemoveImage(imageId)
    }
  }

  return (
    <section className="image-upload-preview" aria-label="Evidence images">
      <div className="image-upload-preview-control">
        <label className="image-upload-preview-label" htmlFor="evidence-images">
          Evidence Images
        </label>
        <p id={helpId} className="image-upload-preview-help">
          Optional. Select one or more JPG, PNG, WebP, or GIF images up to
          5 MB each. Images are not saved in drafts and must be selected again
          after restoring a draft.
        </p>
        <input
          id="evidence-images"
          className="image-upload-preview-input"
          type="file"
          name="evidence"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={handleFileChange}
          aria-invalid={Boolean(validationError)}
          aria-describedby={
            validationError ? `${helpId} ${errorId}` : helpId
          }
        />
        {validationError && (
          <p id={errorId} className="image-upload-preview-error" role="alert">
            {validationError}
          </p>
        )}
      </div>

      <div className="image-upload-preview-selected">
        {images.length > 0 ? (
          <>
            <p className="image-upload-preview-count">
              Selected images: {images.length}
            </p>
            <ul className="image-upload-preview-list">
              {images.map((image) => (
                <li key={image.id} className="image-upload-preview-item">
                  <img
                    className="image-upload-preview-thumbnail"
                    src={image.previewUrl}
                    alt={`Preview of ${image.file.name}`}
                  />
                  <div className="image-upload-preview-info">
                    <p className="image-upload-preview-name">
                      {image.file.name}
                    </p>
                    <p className="image-upload-preview-meta">
                      {getFileTypeLabel(image.file.type)} ·{' '}
                      {formatFileSize(image.file.size)}
                    </p>
                    <button
                      type="button"
                      className="image-upload-preview-remove"
                      aria-label={`Remove ${image.file.name}`}
                      onClick={() => handleRemoveImage(image.id)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="image-upload-preview-empty">
            No evidence images selected.
          </p>
        )}
      </div>
    </section>
  )
}

export default ImageUploadPreview
