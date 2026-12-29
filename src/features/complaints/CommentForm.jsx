import { useId, useState } from 'react'
import api from '../../services/api.js'
import Button from '../../components/common/Button.jsx'
import '../../css/CommentForm.css'

function CommentForm({
  complaintId,
  parentId = null,
  user,
  onCommentCreated,
  onCancel = null,
  editingComment = null,
  onCommentUpdated,
}) {
  let isEditMode = Boolean(editingComment)
  let [content, setContent] = useState(
    isEditMode ? String(editingComment.content || '') : '',
  )
  let [errorMessage, setErrorMessage] = useState('')
  let [submitting, setSubmitting] = useState(false)
  let textareaId = useId()
  let errorId = `${textareaId}-error`
  let effectiveParentId = isEditMode ? editingComment.parentId : parentId
  let isReply =
    effectiveParentId !== null &&
    effectiveParentId !== undefined &&
    String(effectiveParentId).trim() !== ''
  let itemLabel = isReply ? 'reply' : 'comment'
  let formLabel = 'Add a comment'
  let formPlaceholder = 'Write your comment about this complaint'
  let idleSubmitLabel = 'Post Comment'
  let submittingLabel = 'Posting...'

  if (isEditMode) {
    formLabel = isReply ? 'Edit reply' : 'Edit comment'
    formPlaceholder = isReply ? 'Update your reply' : 'Update your comment'
    idleSubmitLabel = 'Save Changes'
    submittingLabel = 'Saving...'
  } else if (isReply) {
    formLabel = 'Write a reply'
    formPlaceholder = 'Write a reply to this comment'
    idleSubmitLabel = 'Post Reply'
  }

  let handleContentChange = (event) => {
    setContent(event.target.value)

    if (errorMessage) {
      setErrorMessage('')
    }
  }

  let handleSubmit = (event) => {
    event.preventDefault()

    if (submitting) {
      return
    }

    let trimmedContent = content.trim()

    if (!trimmedContent) {
      setErrorMessage(
        isEditMode
          ? `Please enter a ${itemLabel} before saving.`
          : `Please enter a ${itemLabel} before submitting.`,
      )
      return
    }

    if (isEditMode) {
      if (
        !editingComment ||
        editingComment.id === null ||
        editingComment.id === undefined ||
        complaintId === null ||
        complaintId === undefined ||
        String(editingComment.complaintId) !== String(complaintId)
      ) {
        setErrorMessage(`Unable to update this ${itemLabel}.`)
        return
      }

      if (
        !user ||
        user.id === null ||
        user.id === undefined ||
        user.id === '' ||
        editingComment.userId === null ||
        editingComment.userId === undefined ||
        String(editingComment.userId) !== String(user.id)
      ) {
        setErrorMessage(`You can only edit your own ${itemLabel}.`)
        return
      }

      let updatedAt = new Date().toISOString()
      let updateData = {
        content: trimmedContent,
        updatedAt: updatedAt,
      }

      setSubmitting(true)
      setErrorMessage('')

      api
        .patch(`/comments/${editingComment.id}`, updateData)
        .then(() => {
          let updatedComment = {
            ...editingComment,
            content: trimmedContent,
            updatedAt: updatedAt,
          }

          setSubmitting(false)

          if (onCommentUpdated) {
            onCommentUpdated(updatedComment)
          }
        })
        .catch(() => {
          setErrorMessage(
            `Unable to update your ${itemLabel}. Please try again.`,
          )
          setSubmitting(false)
        })

      return
    }

    if (!complaintId && complaintId !== 0) {
      setErrorMessage(`Unable to add a ${itemLabel} to this complaint.`)
      return
    }

    if (!user || user.id === null || user.id === undefined || user.id === '') {
      setErrorMessage('You must be logged in to add a comment.')
      return
    }

    let createdAt = new Date().toISOString()
    let commentData = {
      complaintId: String(complaintId),
      userId: user.id,
      authorName: String(user.name || '').trim() || 'Citizen',
      content: trimmedContent,
      createdAt: createdAt,
      updatedAt: createdAt,
      parentId: isReply ? parentId : null,
    }

    setSubmitting(true)
    setErrorMessage('')

    api
      .post('/comments', commentData)
      .then((response) => {
        let responseData = response && response.data
        let savedData =
          responseData && typeof responseData === 'object'
            ? responseData
            : {}
        let createdComment = {
          ...commentData,
          ...savedData,
          id:
            savedData.id !== null && savedData.id !== undefined
              ? savedData.id
              : String(Date.now()),
        }

        setContent('')
        setSubmitting(false)

        if (onCommentCreated) {
          onCommentCreated(createdComment)
        }
      })
      .catch(() => {
        setErrorMessage(`Unable to add your ${itemLabel}. Please try again.`)
        setSubmitting(false)
      })
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <div className="comment-form-field-group">
        <label className="comment-form-label" htmlFor={textareaId}>
          {formLabel}
        </label>
        <textarea
          id={textareaId}
          className="comment-form-textarea"
          name="commentContent"
          value={content}
          onChange={handleContentChange}
          placeholder={formPlaceholder}
          rows={isReply && !isEditMode ? 2 : 3}
          disabled={submitting}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? errorId : undefined}
        ></textarea>
      </div>

      {errorMessage && (
        <p id={errorId} className="comment-form-error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="comment-form-actions">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            disabled={submitting}
            onClick={onCancel}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? submittingLabel : idleSubmitLabel}
        </Button>
      </div>
    </form>
  )
}

export default CommentForm
