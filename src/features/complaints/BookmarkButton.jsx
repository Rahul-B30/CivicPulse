import { useEffect, useRef, useState } from 'react'
import api from '../../services/api.js'
import Button from '../../components/common/Button.jsx'
import '../../css/BookmarkButton.css'

function isMatchingBookmark(bookmark, complaintId, userId) {
  return (
    bookmark &&
    bookmark.complaintId !== null &&
    bookmark.complaintId !== undefined &&
    bookmark.userId !== null &&
    bookmark.userId !== undefined &&
    String(bookmark.complaintId) === complaintId &&
    String(bookmark.userId) === userId
  )
}

function BookmarkButton({ complaintId, user = null }) {
  let normalizedComplaintId =
    complaintId === null || complaintId === undefined
      ? ''
      : String(complaintId).trim()
  let normalizedUserId =
    user && user.id !== null && user.id !== undefined
      ? String(user.id).trim()
      : ''
  let hasValidScope =
    normalizedComplaintId !== '' && normalizedUserId !== ''
  let scopeKey = `${normalizedComplaintId}:${normalizedUserId}`
  let [reloadToken, setReloadToken] = useState(0)
  let [bookmarkState, setBookmarkState] = useState({
    scopeKey: scopeKey,
    bookmarkId: null,
    bookmarked: false,
    loading: hasValidScope,
    loadFailed: false,
    errorMessage: '',
  })
  let [pendingAction, setPendingAction] = useState('')
  let requestPendingRef = useRef(false)
  let stateMatchesScope = bookmarkState.scopeKey === scopeKey
  let loading = stateMatchesScope ? bookmarkState.loading : hasValidScope
  let loadFailed = stateMatchesScope ? bookmarkState.loadFailed : false
  let bookmarked = stateMatchesScope ? bookmarkState.bookmarked : false
  let errorMessage = stateMatchesScope
    ? bookmarkState.errorMessage
    : ''
  let isRequestPending = pendingAction !== ''
  let buttonLabel = 'Bookmark'
  let buttonVariant = 'primary'

  if (loading) {
    buttonLabel = 'Checking...'
  } else if (pendingAction === 'adding') {
    buttonLabel = 'Saving...'
  } else if (pendingAction === 'removing') {
    buttonLabel = 'Removing...'
  } else if (bookmarked) {
    buttonLabel = 'Remove Bookmark'
    buttonVariant = 'secondary'
  }

  useEffect(() => {
    let isActive = true

    if (!hasValidScope) {
      return () => {
        isActive = false
      }
    }

    api
      .get('/bookmarks', {
        params: {
          complaintId: normalizedComplaintId,
          userId: normalizedUserId,
        },
      })
      .then((response) => {
        if (!isActive) {
          return
        }

        let bookmarkRecords = Array.isArray(response.data)
          ? response.data
          : []
        let matchingBookmark =
          bookmarkRecords.find((bookmark) => {
            return isMatchingBookmark(
              bookmark,
              normalizedComplaintId,
              normalizedUserId,
            )
          }) || null
        let matchingBookmarkId = null

        if (
          matchingBookmark &&
          matchingBookmark.id !== null &&
          matchingBookmark.id !== undefined &&
          String(matchingBookmark.id).trim() !== ''
        ) {
          matchingBookmarkId = matchingBookmark.id
        }

        setBookmarkState({
          scopeKey: scopeKey,
          bookmarkId: matchingBookmarkId,
          bookmarked: Boolean(matchingBookmark),
          loading: false,
          loadFailed: false,
          errorMessage: '',
        })
      })
      .catch(() => {
        if (!isActive) {
          return
        }

        setBookmarkState({
          scopeKey: scopeKey,
          bookmarkId: null,
          bookmarked: false,
          loading: false,
          loadFailed: true,
          errorMessage: 'Unable to load bookmark status. Please try again.',
        })
      })

    return () => {
      isActive = false
    }
  }, [
    hasValidScope,
    normalizedComplaintId,
    normalizedUserId,
    reloadToken,
    scopeKey,
  ])

  let handleBookmarkToggle = () => {
    if (requestPendingRef.current || loading || loadFailed) {
      return
    }

    if (!hasValidScope) {
      setBookmarkState({
        scopeKey: scopeKey,
        bookmarkId: null,
        bookmarked: false,
        loading: false,
        loadFailed: false,
        errorMessage: 'Unable to bookmark this complaint.',
      })
      return
    }

    let baseStateMatchesScope = bookmarkState.scopeKey === scopeKey
    let baseBookmarked = baseStateMatchesScope
      ? bookmarkState.bookmarked
      : false
    let baseBookmarkId = baseStateMatchesScope
      ? bookmarkState.bookmarkId
      : null

    if (baseBookmarked) {
      if (
        baseBookmarkId === null ||
        baseBookmarkId === undefined ||
        String(baseBookmarkId).trim() === ''
      ) {
        setBookmarkState({
          scopeKey: scopeKey,
          bookmarkId: null,
          bookmarked: true,
          loading: false,
          loadFailed: false,
          errorMessage:
            'Unable to remove this bookmark because its record ID is missing.',
        })
        return
      }

      let bookmarkIdToDelete = String(baseBookmarkId)
      let previousState = {
        scopeKey: scopeKey,
        bookmarkId: baseBookmarkId,
        bookmarked: true,
        loading: false,
        loadFailed: false,
        errorMessage: '',
      }

      requestPendingRef.current = true
      setPendingAction('removing')
      setBookmarkState({
        scopeKey: scopeKey,
        bookmarkId: null,
        bookmarked: false,
        loading: false,
        loadFailed: false,
        errorMessage: '',
      })

      api
        .delete(`/bookmarks/${bookmarkIdToDelete}`)
        .then(() => {
          requestPendingRef.current = false
          setPendingAction('')
          setBookmarkState({
            scopeKey: scopeKey,
            bookmarkId: null,
            bookmarked: false,
            loading: false,
            loadFailed: false,
            errorMessage: '',
          })
        })
        .catch(() => {
          requestPendingRef.current = false
          setPendingAction('')
          setBookmarkState({
            ...previousState,
            errorMessage:
              'Unable to remove bookmark. Please try again.',
          })
        })
      return
    }

    let createdAt = new Date().toISOString()
    let bookmarkData = {
      complaintId: normalizedComplaintId,
      userId: normalizedUserId,
      createdAt: createdAt,
    }
    let previousState = {
      scopeKey: scopeKey,
      bookmarkId: null,
      bookmarked: false,
      loading: false,
      loadFailed: false,
      errorMessage: '',
    }

    requestPendingRef.current = true
    setPendingAction('adding')
    setBookmarkState({
      scopeKey: scopeKey,
      bookmarkId: null,
      bookmarked: true,
      loading: false,
      loadFailed: false,
      errorMessage: '',
    })

    api
      .post('/bookmarks', bookmarkData)
      .then((response) => {
        let responseData =
          response && response.data && typeof response.data === 'object'
            ? response.data
            : {}
        let savedBookmarkId =
          responseData.id !== null && responseData.id !== undefined
            ? String(responseData.id).trim()
            : ''

        requestPendingRef.current = false
        setPendingAction('')
        setBookmarkState({
          scopeKey: scopeKey,
          bookmarkId:
            savedBookmarkId !== '' ? savedBookmarkId : null,
          bookmarked: true,
          loading: false,
          loadFailed: false,
          errorMessage:
            savedBookmarkId !== ''
              ? ''
              : 'Bookmark saved, but its record ID could not be read.',
        })
      })
      .catch(() => {
        requestPendingRef.current = false
        setPendingAction('')
        setBookmarkState({
          ...previousState,
          errorMessage:
            'Unable to bookmark this complaint. Please try again.',
        })
      })
  }

  let handleRetryLoad = () => {
    if (requestPendingRef.current) {
      return
    }

    setBookmarkState({
      scopeKey: scopeKey,
      bookmarkId: null,
      bookmarked: false,
      loading: true,
      loadFailed: false,
      errorMessage: '',
    })
    setReloadToken((previousValue) => previousValue + 1)
  }

  return (
    <div
      className={
        bookmarked
          ? 'bookmark-control bookmark-control--active'
          : 'bookmark-control'
      }
    >
      <div className="bookmark-control-main">
        <Button
          variant={buttonVariant}
          onClick={handleBookmarkToggle}
          disabled={
            loading ||
            loadFailed ||
            isRequestPending ||
            !hasValidScope
          }
        >
          {buttonLabel}
        </Button>

        {loading && (
          <p className="bookmark-control-note" role="status">
            Checking bookmark status...
          </p>
        )}

        {!loading && bookmarked && (
          <p className="bookmark-control-status">Bookmarked</p>
        )}
      </div>

      {normalizedUserId === '' && (
        <p className="bookmark-control-note">
          Log in to bookmark this complaint.
        </p>
      )}

      {normalizedUserId !== '' && normalizedComplaintId === '' && (
        <p className="bookmark-control-error" role="alert">
          Unable to bookmark this complaint.
        </p>
      )}

      {loadFailed && errorMessage && (
        <div className="bookmark-control-error-row">
          <p className="bookmark-control-error" role="alert">
            {errorMessage}
          </p>
          <Button
            variant="secondary"
            onClick={handleRetryLoad}
            disabled={loading || isRequestPending}
          >
            Retry
          </Button>
        </div>
      )}

      {!loadFailed && errorMessage && (
        <p className="bookmark-control-error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
}

export default BookmarkButton
