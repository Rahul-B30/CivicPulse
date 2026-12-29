import { useState } from 'react'
import api from '../../services/api.js'
import Button from '../../components/common/Button.jsx'
import CommentForm from './CommentForm.jsx'
import '../../css/CommentItem.css'

function formatCommentDate(value) {
  if (!value) {
    return 'Date unavailable'
  }

  let date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleString()
}

function CommentItem({
  comment,
  complaintId,
  user,
  repliesByParentId,
  onReplyCreated,
  onCommentUpdated,
  onCommentDeleted,
  actions = null,
  children = null,
}) {
  let [isReplying, setIsReplying] = useState(false)
  let [isEditing, setIsEditing] = useState(false)
  let [isDeleting, setIsDeleting] = useState(false)
  let [deleteError, setDeleteError] = useState('')

  if (!comment) {
    return null
  }

  let authorName = String(comment.authorName || '').trim() || 'Unknown author'
  let content = String(comment.content || '')
  let createdAt = comment.createdAt || ''
  let formattedDate = formatCommentDate(createdAt)
  let isReply =
    comment.parentId !== null &&
    comment.parentId !== undefined &&
    String(comment.parentId).trim() !== ''
  let canReply =
    Boolean(user) &&
    complaintId !== null &&
    complaintId !== undefined &&
    String(complaintId).trim() !== '' &&
    comment.id !== null &&
    comment.id !== undefined &&
    String(comment.id).trim() !== ''
  let isOwnComment =
    Boolean(user) &&
    user.id !== null &&
    user.id !== undefined &&
    user.id !== '' &&
    comment.userId !== null &&
    comment.userId !== undefined &&
    String(comment.userId) === String(user.id)
  let canManageComment =
    isOwnComment &&
    comment.id !== null &&
    comment.id !== undefined &&
    String(comment.id).trim() !== ''
  let replies = repliesByParentId
    ? repliesByParentId.get(String(comment.id))
    : null
  let replyList = Array.isArray(replies) ? replies : []

  let handleReplyToggle = () => {
    setIsReplying((previousValue) => !previousValue)
  }

  let handleReplyCancel = () => {
    setIsReplying(false)
  }

  let handleReplyCreated = (newReply) => {
    setIsReplying(false)

    if (onReplyCreated) {
      onReplyCreated(newReply)
    }
  }

  let handleEditStart = () => {
    setDeleteError('')
    setIsReplying(false)
    setIsEditing(true)
  }

  let handleEditCancel = () => {
    setIsEditing(false)
  }

  let handleCommentUpdated = (updatedComment) => {
    setIsEditing(false)

    if (onCommentUpdated) {
      onCommentUpdated(updatedComment)
    }
  }

  let handleDelete = () => {
    setDeleteError('')

    if (isDeleting) {
      return
    }

    if (!canManageComment) {
      setDeleteError('You can only delete your own comments.')
      return
    }

    if (replyList.length > 0) {
      setDeleteError(
        'This comment has replies. Delete the replies before deleting this comment.',
      )
      return
    }

    let confirmed = window.confirm(
      isReply
        ? 'Are you sure you want to delete this reply?'
        : 'Are you sure you want to delete this comment?',
    )

    if (!confirmed) {
      return
    }

    setIsDeleting(true)

    api
      .delete(`/comments/${comment.id}`)
      .then(() => {
        setIsDeleting(false)

        if (onCommentDeleted) {
          onCommentDeleted(comment.id)
        }
      })
      .catch(() => {
        setIsDeleting(false)
        setDeleteError(
          isReply
            ? 'Unable to delete this reply. Please try again.'
            : 'Unable to delete this comment. Please try again.',
        )
      })
  }

  return (
    <article className="comment-item">
      <header className="comment-item-header">
        <p className="comment-item-author">{authorName}</p>
        <time className="comment-item-date" dateTime={createdAt || undefined}>
          {formattedDate}
        </time>
      </header>

      <p className="comment-item-content">{content}</p>

      {!isEditing && (canReply || canManageComment || actions) && (
        <div className="comment-item-actions">
          {canReply && (
            <Button variant="secondary" onClick={handleReplyToggle}>
              {isReplying ? 'Cancel Reply' : 'Reply'}
            </Button>
          )}
          {canManageComment && (
            <Button variant="secondary" onClick={handleEditStart}>
              Edit
            </Button>
          )}
          {canManageComment && (
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          )}
          {actions}
        </div>
      )}

      {deleteError && (
        <p className="comment-item-error" role="alert">
          {deleteError}
        </p>
      )}

      {isEditing && canManageComment && (
        <div className="comment-item-edit-form">
          <CommentForm
            complaintId={complaintId}
            user={user}
            editingComment={comment}
            onCommentUpdated={handleCommentUpdated}
            onCancel={handleEditCancel}
          />
        </div>
      )}

      {isReplying && canReply && !isEditing && (
        <div className="comment-item-reply-form">
          <CommentForm
            complaintId={complaintId}
            parentId={comment.id}
            user={user}
            onCommentCreated={handleReplyCreated}
            onCancel={handleReplyCancel}
          />
        </div>
      )}

      {(replyList.length > 0 || children) && (
        <div className="comment-item-replies">
          {children}
          {replyList.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              complaintId={complaintId}
              user={user}
              repliesByParentId={repliesByParentId}
              onReplyCreated={onReplyCreated}
              onCommentUpdated={onCommentUpdated}
              onCommentDeleted={onCommentDeleted}
            />
          ))}
        </div>
      )}
    </article>
  )
}

export default CommentItem
