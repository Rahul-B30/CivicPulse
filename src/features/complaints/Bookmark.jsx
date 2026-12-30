import { useEffect, useRef, useState } from 'react'
import api from '../../services/api.js'
import Button from '../../components/common/Button.jsx'
import '../../css/Bookmark.css'

function normalizeBookmarkId(value) {
  return value === null || value === undefined ? '' : String(value).trim()
}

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

function getBookmarkRecordDetails(bookmarks) {
  let bookmarkIds = []
  let hasUnaddressableBookmark = false

  bookmarks.forEach((bookmark) => {
    let bookmarkId = normalizeBookmarkId(bookmark && bookmark.id)

    if (bookmarkId === '') {
      hasUnaddressableBookmark = true
      return
    }

    if (!bookmarkIds.includes(bookmarkId)) {
      bookmarkIds.push(bookmarkId)
    }
  })

  return {
    bookmarkIds,
    hasUnaddressableBookmark,
  }
}

function Bookmark({ complaintId, user = null }) {
  let normalizedComplaintId = normalizeBookmarkId(complaintId)
  let normalizedUserId = normalizeBookmarkId(user && user.id)
  let hasValidScope =
    normalizedComplaintId !== '' && normalizedUserId !== ''
  let scopeKey = `${normalizedComplaintId}:${normalizedUserId}`
  let [reloadToken, setReloadToken] = useState(0)
  let [bookmarkState, setBookmarkState] = useState({
    scopeKey: scopeKey,
    bookmarkIds: [],
    hasUnaddressableBookmark: false,
    bookmarked: false,
    loading: hasValidScope,
    loadFailed: false,
    errorMessage: '',
  })
  let [pendingAction, setPendingAction] = useState('')
  let requestPendingRef = useRef(false)
  let stateMatchesScope = bookmarkState.scopeKey === scopeKey
  let bookmarkIds =
    stateMatchesScope && Array.isArray(bookmarkState.bookmarkIds)
      ? bookmarkState.bookmarkIds
      : []
  let hasUnaddressableBookmark = stateMatchesScope
    ? bookmarkState.hasUnaddressableBookmark
    : false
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
      .get('/bookmarks')
      .then((response) => {
        if (!isActive) {
          return
        }

        let bookmarkRecords = Array.isArray(response.data)
          ? response.data
          : []
        let matchingBookmarks = bookmarkRecords.filter((bookmark) => {
          return isMatchingBookmark(
            bookmark,
            normalizedComplaintId,
            normalizedUserId,
          )
        })
        let recordDetails = getBookmarkRecordDetails(matchingBookmarks)

        setBookmarkState({
          scopeKey: scopeKey,
          bookmarkIds: recordDetails.bookmarkIds,
          hasUnaddressableBookmark: recordDetails.hasUnaddressableBookmark,
          bookmarked: matchingBookmarks.length > 0,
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
          bookmarkIds: [],
          hasUnaddressableBookmark: false,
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
        bookmarkIds: [],
        hasUnaddressableBookmark: false,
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
    let baseBookmarkIds = bookmarkIds
    let baseHasUnaddressableBookmark = hasUnaddressableBookmark

    if (baseBookmarked) {
      if (baseBookmarkIds.length === 0) {
        setBookmarkState({
          scopeKey: scopeKey,
          bookmarkIds: [],
          hasUnaddressableBookmark: baseHasUnaddressableBookmark,
          bookmarked: true,
          loading: false,
          loadFailed: false,
          errorMessage:
            'Unable to remove this bookmark because its record ID is missing.',
        })
        return
      }

      let bookmarkIdsToDelete = baseBookmarkIds.slice()

      requestPendingRef.current = true
      setPendingAction('removing')
      setBookmarkState({
        scopeKey: scopeKey,
        bookmarkIds: [],
        hasUnaddressableBookmark: false,
        bookmarked: false,
        loading: false,
        loadFailed: false,
        errorMessage: '',
      })

      Promise.all(
        bookmarkIdsToDelete.map((bookmarkIdToDelete) =>
          api
            .delete(`/bookmarks/${bookmarkIdToDelete}`)
            .then(() => {
              return {
                bookmarkId: bookmarkIdToDelete,
                deleted: true,
              }
            })
            .catch(() => {
              return {
                bookmarkId: bookmarkIdToDelete,
                deleted: false,
              }
            }),
        ),
      ).then((deleteResults) => {
        let failedBookmarkIds = deleteResults
          .filter((result) => !result.deleted)
          .map((result) => result.bookmarkId)

        requestPendingRef.current = false
        setPendingAction('')

        if (failedBookmarkIds.length > 0) {
          setBookmarkState({
            scopeKey: scopeKey,
            bookmarkIds: failedBookmarkIds,
            hasUnaddressableBookmark: baseHasUnaddressableBookmark,
            bookmarked: true,
            loading: false,
            loadFailed: false,
            errorMessage: 'Unable to remove bookmark. Please try again.',
          })
          return
        }

        if (baseHasUnaddressableBookmark) {
          setBookmarkState({
            scopeKey: scopeKey,
            bookmarkIds: [],
            hasUnaddressableBookmark: true,
            bookmarked: true,
            loading: false,
            loadFailed: false,
            errorMessage:
              'Unable to remove this bookmark because its record ID is missing.',
          })
          return
        }

        setBookmarkState({
          scopeKey: scopeKey,
          bookmarkIds: [],
          hasUnaddressableBookmark: false,
          bookmarked: false,
          loading: false,
          loadFailed: false,
          errorMessage: '',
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
      bookmarkIds: baseBookmarkIds,
      hasUnaddressableBookmark: baseHasUnaddressableBookmark,
      bookmarked: false,
      loading: false,
      loadFailed: false,
      errorMessage: '',
    }

    requestPendingRef.current = true
    setPendingAction('adding')
    setBookmarkState({
      scopeKey: scopeKey,
      bookmarkIds: [],
      hasUnaddressableBookmark: false,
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
        let savedBookmarkId = normalizeBookmarkId(responseData.id)

        requestPendingRef.current = false
        setPendingAction('')
        setBookmarkState({
          scopeKey: scopeKey,
          bookmarkIds: savedBookmarkId !== '' ? [savedBookmarkId] : [],
          hasUnaddressableBookmark: savedBookmarkId === '',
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
      bookmarkIds: [],
      hasUnaddressableBookmark: false,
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

export default Bookmark
