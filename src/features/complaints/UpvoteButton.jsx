import { useRef, useState } from 'react'
import api from '../../services/api.js'
import Button from '../../components/common/Button.jsx'
import '../../css/UpvoteButton.css'

function normalizeVoteCount(value) {
  let voteCount = Number(value)

  if (!Number.isFinite(voteCount) || voteCount < 0) {
    return 0
  }

  return Math.floor(voteCount)
}

function normalizeUpvotedBy(value) {
  if (!Array.isArray(value)) {
    return []
  }

  let normalizedUserIds = []

  value.forEach((userId) => {
    if (userId === null || userId === undefined) {
      return
    }

    let normalizedUserId = String(userId).trim()

    if (
      normalizedUserId !== '' &&
      !normalizedUserIds.includes(normalizedUserId)
    ) {
      normalizedUserIds.push(normalizedUserId)
    }
  })

  return normalizedUserIds
}

function UpvoteButton({
  complaintId,
  votes = 0,
  upvotedBy = [],
  user = null,
}) {
  let currentComplaintId =
    complaintId === null || complaintId === undefined
      ? ''
      : String(complaintId).trim()
  let currentUserId =
    user && user.id !== null && user.id !== undefined
      ? String(user.id).trim()
      : ''
  let initialUpvotedBy = normalizeUpvotedBy(upvotedBy)
  let [upvoteState, setUpvoteState] = useState({
    complaintId: currentComplaintId,
    votes: normalizeVoteCount(votes),
    upvotedBy: initialUpvotedBy,
    errorMessage: '',
  })
  let [submitting, setSubmitting] = useState(false)
  let requestPendingRef = useRef(false)
  let stateMatchesComplaint = upvoteState.complaintId === currentComplaintId
  let displayedVotes = stateMatchesComplaint
    ? upvoteState.votes
    : normalizeVoteCount(votes)
  let displayedUpvotedBy = stateMatchesComplaint
    ? upvoteState.upvotedBy
    : initialUpvotedBy
  let hasUpvoted =
    currentUserId !== '' && displayedUpvotedBy.includes(currentUserId)
  let errorMessage = stateMatchesComplaint ? upvoteState.errorMessage : ''
  let hasValidComplaintId = currentComplaintId !== ''
  let voteCountLabel = `${displayedVotes} ${
    displayedVotes === 1 ? 'upvote' : 'upvotes'
  }`
  let buttonLabel = 'Upvote'

  if (submitting) {
    buttonLabel = 'Upvoting...'
  } else if (hasUpvoted) {
    buttonLabel = 'Upvoted'
  }

  let handleUpvote = () => {
    if (requestPendingRef.current || submitting) {
      return
    }

    let baseVotes = stateMatchesComplaint
      ? upvoteState.votes
      : normalizeVoteCount(votes)
    let baseUpvotedBy = stateMatchesComplaint
      ? upvoteState.upvotedBy
      : initialUpvotedBy

    if (!hasValidComplaintId) {
      setUpvoteState({
        complaintId: currentComplaintId,
        votes: baseVotes,
        upvotedBy: baseUpvotedBy,
        errorMessage: 'Unable to upvote this complaint.',
      })
      return
    }

    if (currentUserId === '') {
      setUpvoteState({
        complaintId: currentComplaintId,
        votes: baseVotes,
        upvotedBy: baseUpvotedBy,
        errorMessage: 'Please log in to upvote this complaint.',
      })
      return
    }

    if (baseUpvotedBy.includes(currentUserId)) {
      setUpvoteState({
        complaintId: currentComplaintId,
        votes: baseVotes,
        upvotedBy: baseUpvotedBy,
        errorMessage: 'You have already upvoted this complaint.',
      })
      return
    }

    let previousState = {
      complaintId: currentComplaintId,
      votes: baseVotes,
      upvotedBy: baseUpvotedBy,
      errorMessage: '',
    }
    let nextVotes = baseVotes + 1
    let nextUpvotedBy = [...baseUpvotedBy, currentUserId]

    requestPendingRef.current = true
    setSubmitting(true)
    setUpvoteState({
      complaintId: currentComplaintId,
      votes: nextVotes,
      upvotedBy: nextUpvotedBy,
      errorMessage: '',
    })

    api
      .patch(`/complaints/${currentComplaintId}`, {
        votes: nextVotes,
        upvotedBy: nextUpvotedBy,
      })
      .then((response) => {
        let responseData =
          response && response.data && typeof response.data === 'object'
            ? response.data
            : {}
        let savedVotes =
          responseData.votes !== null && responseData.votes !== undefined
            ? normalizeVoteCount(responseData.votes)
            : nextVotes
        let savedUpvotedBy = Array.isArray(responseData.upvotedBy)
          ? normalizeUpvotedBy(responseData.upvotedBy)
          : nextUpvotedBy

        requestPendingRef.current = false
        setSubmitting(false)
        setUpvoteState({
          complaintId: currentComplaintId,
          votes: savedVotes,
          upvotedBy: savedUpvotedBy,
          errorMessage: '',
        })
      })
      .catch(() => {
        requestPendingRef.current = false
        setSubmitting(false)
        setUpvoteState({
          ...previousState,
          errorMessage: 'Unable to upvote this complaint. Please try again.',
        })
      })
  }

  return (
    <div
      className={
        hasUpvoted
          ? 'upvote-control upvote-control--active'
          : 'upvote-control'
      }
    >
      <div className="upvote-control-main">
        <Button
          variant={hasUpvoted ? 'secondary' : 'primary'}
          onClick={handleUpvote}
          disabled={
            submitting ||
            hasUpvoted ||
            !hasValidComplaintId ||
            currentUserId === ''
          }
        >
          {buttonLabel}
        </Button>
        <p className="upvote-control-count" aria-live="polite">
          {voteCountLabel}
        </p>
      </div>

      {hasUpvoted && (
        <p className="upvote-control-status">
          You have upvoted this complaint.
        </p>
      )}

      {currentUserId === '' && (
        <p className="upvote-control-status">
          Log in to upvote this complaint.
        </p>
      )}

      {currentUserId !== '' && !hasValidComplaintId && (
        <p className="upvote-control-error" role="alert">
          Unable to upvote this complaint.
        </p>
      )}

      {errorMessage && (
        <p className="upvote-control-error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
}

export default UpvoteButton
