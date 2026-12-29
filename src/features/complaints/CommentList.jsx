import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import api from '../../services/api.js'
import Card from '../../components/common/Card.jsx'
import CommentForm from './CommentForm.jsx'
import CommentItem from './CommentItem.jsx'
import '../../css/CommentList.css'

function isTopLevelComment(comment) {
  return (
    comment &&
    (comment.parentId === null ||
      comment.parentId === undefined ||
      comment.parentId === '')
  )
}

function buildRepliesByParentId(comments) {
  let repliesByParentId = new Map()

  comments.forEach((comment) => {
    if (!comment || isTopLevelComment(comment)) {
      return
    }

    let parentKey = String(comment.parentId)
    let existingReplies = repliesByParentId.get(parentKey) || []
    repliesByParentId.set(parentKey, [...existingReplies, comment])
  })

  return repliesByParentId
}

function CommentList({ complaintId }) {
  let { user } = useContext(AuthContext)
  let currentComplaintId = String(complaintId)
  let [commentState, setCommentState] = useState({
    complaintId: currentComplaintId,
    comments: [],
    loading: true,
    error: '',
  })

  let isCurrentComplaint = commentState.complaintId === currentComplaintId
  let comments = isCurrentComplaint ? commentState.comments : []
  let loading = isCurrentComplaint ? commentState.loading : true
  let error = isCurrentComplaint ? commentState.error : ''

  useEffect(() => {
    let isActive = true
    let requestComplaintId = String(complaintId)

    api
      .get('/comments', {
        params: {
          complaintId: requestComplaintId,
        },
      })
      .then((response) => {
        if (!isActive) {
          return
        }

        let commentData = Array.isArray(response.data)
          ? response.data.filter((comment) => {
              return (
                comment &&
                String(comment.complaintId) === requestComplaintId
              )
            })
          : []

        setCommentState({
          complaintId: requestComplaintId,
          comments: commentData,
          loading: false,
          error: '',
        })
      })
      .catch(() => {
        if (!isActive) {
          return
        }

        setCommentState({
          complaintId: requestComplaintId,
          comments: [],
          loading: false,
          error: 'Unable to load comments. Please try again later.',
        })
      })

    return () => {
      isActive = false
    }
  }, [complaintId])

  let handleCommentCreated = (newComment) => {
    if (
      !newComment ||
      newComment.complaintId === null ||
      newComment.complaintId === undefined ||
      String(newComment.complaintId) !== currentComplaintId
    ) {
      return
    }

    setCommentState((previousState) => {
      let previousComments =
        previousState.complaintId === currentComplaintId
          ? previousState.comments
          : []
      let isReply = !isTopLevelComment(newComment)

      if (isReply) {
        let parentExists = previousComments.some((comment) => {
          return comment && String(comment.id) === String(newComment.parentId)
        })

        if (!parentExists) {
          return previousState
        }
      }

      if (previousState.complaintId !== currentComplaintId) {
        return {
          complaintId: currentComplaintId,
          comments: [newComment],
          loading: false,
          error: '',
        }
      }

      return {
        ...previousState,
        comments: [...previousState.comments, newComment],
      }
    })
  }

  let handleCommentUpdated = (updatedComment) => {
    if (
      !updatedComment ||
      updatedComment.id === null ||
      updatedComment.id === undefined ||
      updatedComment.complaintId === null ||
      updatedComment.complaintId === undefined ||
      String(updatedComment.complaintId) !== currentComplaintId ||
      !user ||
      user.id === null ||
      user.id === undefined ||
      updatedComment.userId === null ||
      updatedComment.userId === undefined ||
      String(updatedComment.userId) !== String(user.id)
    ) {
      return
    }

    setCommentState((previousState) => {
      if (previousState.complaintId !== currentComplaintId) {
        return previousState
      }

      let targetComment = previousState.comments.find((comment) => {
        return comment && String(comment.id) === String(updatedComment.id)
      })

      if (
        !targetComment ||
        targetComment.userId === null ||
        targetComment.userId === undefined ||
        String(targetComment.userId) !== String(user.id) ||
        String(targetComment.complaintId) !== currentComplaintId
      ) {
        return previousState
      }

      let nextComments = previousState.comments.map((comment) => {
        if (!comment || String(comment.id) !== String(updatedComment.id)) {
          return comment
        }

        return {
          ...comment,
          content:
            updatedComment.content !== null &&
            updatedComment.content !== undefined
              ? updatedComment.content
              : comment.content,
          updatedAt: updatedComment.updatedAt || comment.updatedAt,
        }
      })

      return {
        ...previousState,
        comments: nextComments,
      }
    })
  }

  let handleCommentDeleted = (deletedCommentId) => {
    if (
      deletedCommentId === null ||
      deletedCommentId === undefined ||
      String(deletedCommentId).trim() === ''
    ) {
      return
    }

    setCommentState((previousState) => {
      if (previousState.complaintId !== currentComplaintId) {
        return previousState
      }

      let targetComment = previousState.comments.find((comment) => {
        return comment && String(comment.id) === String(deletedCommentId)
      })

      if (
        !targetComment ||
        !user ||
        user.id === null ||
        user.id === undefined ||
        targetComment.userId === null ||
        targetComment.userId === undefined ||
        String(targetComment.userId) !== String(user.id) ||
        String(targetComment.complaintId) !== currentComplaintId
      ) {
        return previousState
      }

      let hasReplies = previousState.comments.some((comment) => {
        return (
          comment &&
          comment.parentId !== null &&
          comment.parentId !== undefined &&
          String(comment.parentId).trim() !== '' &&
          String(comment.parentId) === String(deletedCommentId)
        )
      })

      if (hasReplies) {
        return previousState
      }

      let nextComments = previousState.comments.filter((comment) => {
        return !comment || String(comment.id) !== String(deletedCommentId)
      })

      return {
        ...previousState,
        comments: nextComments,
      }
    })
  }

  let topLevelComments = comments.filter(isTopLevelComment)
  let repliesByParentId = buildRepliesByParentId(comments)

  return (
    <Card title="Comments" className="comment-list-card">
      <div className="comment-list">
        {loading && (
          <p className="comment-list-status" role="status">
            Loading comments...
          </p>
        )}

        {!loading && error && (
          <p className="comment-list-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && topLevelComments.length === 0 && (
          <p className="comment-list-empty" role="status">
            No comments yet. Be the first to comment.
          </p>
        )}

        {!loading && !error && topLevelComments.length > 0 && (
          <ul className="comment-list-items">
            {topLevelComments.map((comment) => (
              <li key={comment.id} className="comment-list-entry">
                <CommentItem
                  comment={comment}
                  complaintId={currentComplaintId}
                  user={user}
                  repliesByParentId={repliesByParentId}
                  onReplyCreated={handleCommentCreated}
                  onCommentUpdated={handleCommentUpdated}
                  onCommentDeleted={handleCommentDeleted}
                />
              </li>
            ))}
          </ul>
        )}

        {!loading && user && (
          <CommentForm
            complaintId={currentComplaintId}
            user={user}
            onCommentCreated={handleCommentCreated}
          />
        )}
      </div>
    </Card>
  )
}

export default CommentList
