import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { AuthContext } from './AuthContext.jsx'
import NotificationToast from '../features/notifications/NotificationToast.jsx'
import {
  fetchNotifications,
  markNotificationAsRead,
} from '../features/notifications/notificationService.js'

export let NotificationContext = createContext()

function getUserKey(user) {
  if (
    user == null ||
    user.id == null ||
    user.role == null ||
    String(user.id).trim() === '' ||
    String(user.role).trim() === ''
  ) {
    return ''
  }

  return `${String(user.id).trim()}:${String(user.role).trim()}`
}

function filterNotificationsForUser(notificationData, user) {
  if (
    !Array.isArray(notificationData) ||
    user == null ||
    user.id == null ||
    user.role == null
  ) {
    return []
  }

  return notificationData.filter(
    (notification) =>
      notification != null &&
      notification.recipientId != null &&
      notification.recipientRole != null &&
      String(notification.recipientId) === String(user.id) &&
      notification.recipientRole === user.role,
  )
}

function clearToastTimeout(timeoutRef) {
  if (timeoutRef.current != null) {
    clearTimeout(timeoutRef.current)
    timeoutRef.current = null
  }
}

function getNotificationToastMessage(notification) {
  if (notification == null) {
    return 'New notification.'
  }

  if (
    notification.message != null &&
    String(notification.message).trim() !== ''
  ) {
    return String(notification.message).trim()
  }

  if (
    notification.title != null &&
    String(notification.title).trim() !== ''
  ) {
    return String(notification.title).trim()
  }

  return 'New notification.'
}

function preserveLocalReadState(fetchedNotifications, currentNotifications) {
  if (!Array.isArray(currentNotifications)) {
    return fetchedNotifications
  }

  return fetchedNotifications.map((notification) => {
    if (notification == null || notification.id == null) {
      return notification
    }

    let normalizedId = String(notification.id).trim()
    let wasMarkedRead = currentNotifications.some(
      (currentNotification) =>
        currentNotification != null &&
        currentNotification.id != null &&
        String(currentNotification.id).trim() === normalizedId &&
        currentNotification.isRead === true,
    )

    if (wasMarkedRead) {
      return { ...notification, isRead: true }
    }

    return notification
  })
}

export function NotificationProvider({ children }) {
  let { user } = useContext(AuthContext)
  let [notifications, setNotifications] = useState([])
  let [toast, setToast] = useState(null)
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let pendingNotificationIdsRef = useRef(new Set())
  let requestSequenceRef = useRef(0)
  let isFetchingRef = useRef(false)
  let isMountedRef = useRef(true)
  let toastTimeoutRef = useRef(null)
  let seenNotificationIdsRef = useRef(new Set())
  let hasNotificationBaselineRef = useRef(false)
  let activeUserKey = getUserKey(user)
  let activeUserKeyRef = useRef(activeUserKey)
  let notificationsUserKeyRef = useRef(activeUserKey)

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
      clearToastTimeout(toastTimeoutRef)
    }
  }, [])

  useEffect(() => {
    activeUserKeyRef.current = activeUserKey
  }, [activeUserKey])

  let dismissToast = useCallback(() => {
    clearToastTimeout(toastTimeoutRef)
    setToast(null)
  }, [])

  let showToast = useCallback((message, type = 'info') => {
    clearToastTimeout(toastTimeoutRef)
    setToast({ message: message, type: type })
    toastTimeoutRef.current = setTimeout(() => {
      toastTimeoutRef.current = null

      if (isMountedRef.current) {
        setToast(null)
      }
    }, 5000)
  }, [])

  let refreshNotifications = useCallback(async (
    showLoading = true,
    notifyNewNotifications = false,
  ) => {
    let requestSequence = requestSequenceRef.current + 1
    requestSequenceRef.current = requestSequence

    if (notificationsUserKeyRef.current !== activeUserKey) {
      notificationsUserKeyRef.current = activeUserKey
      clearToastTimeout(toastTimeoutRef)
      setToast(null)
      seenNotificationIdsRef.current = new Set()
      hasNotificationBaselineRef.current = false
      setNotifications([])
    }

    if (activeUserKey === '') {
      isFetchingRef.current = false
      setError('')
      setLoading(false)
      return
    }

    isFetchingRef.current = true

    if (showLoading) {
      setLoading(true)
    }

    setError('')

    try {
      let notificationData = await fetchNotifications()

      if (
        !isMountedRef.current ||
        requestSequenceRef.current !== requestSequence
      ) {
        return
      }

      let filteredNotifications = filterNotificationsForUser(
        notificationData,
        user,
      )
      let newNotifications = []

      if (
        notifyNewNotifications &&
        hasNotificationBaselineRef.current
      ) {
        newNotifications = filteredNotifications.filter((notification) => {
          if (notification == null || notification.id == null) {
            return false
          }

          let normalizedId = String(notification.id).trim()

          return (
            normalizedId !== '' &&
            !seenNotificationIdsRef.current.has(normalizedId)
          )
        })
      }

      filteredNotifications.forEach((notification) => {
        if (notification != null && notification.id != null) {
          let normalizedId = String(notification.id).trim()

          if (normalizedId !== '') {
            seenNotificationIdsRef.current.add(normalizedId)
          }
        }
      })
      hasNotificationBaselineRef.current = true

      setNotifications((currentNotifications) =>
        preserveLocalReadState(
          filteredNotifications,
          currentNotifications,
        ),
      )

      if (newNotifications.length > 0) {
        let newNotification =
          newNotifications[newNotifications.length - 1]

        showToast(getNotificationToastMessage(newNotification), 'info')
      }
    } catch {
      if (
        !isMountedRef.current ||
        requestSequenceRef.current !== requestSequence
      ) {
        return
      }

      setNotifications([])
      setError('Unable to load notifications. Please try again later.')
    } finally {
      if (requestSequenceRef.current === requestSequence) {
        isFetchingRef.current = false

        if (isMountedRef.current && showLoading) {
          setLoading(false)
        }
      }
    }
  }, [activeUserKey, user, showToast])

  useEffect(() => {
    let loadNotifications = async () => {
      await refreshNotifications()
    }

    loadNotifications()

    return () => {
      requestSequenceRef.current += 1
    }
  }, [activeUserKey, refreshNotifications])

  useEffect(() => {
    if (activeUserKey === '') {
      return
    }

    let intervalId = setInterval(() => {
      if (!isMountedRef.current || isFetchingRef.current) {
        return
      }

      refreshNotifications(false, true)
    }, 30000)

    return () => {
      clearInterval(intervalId)
    }
  }, [activeUserKey, refreshNotifications])

  let unreadCount = notifications.filter(
    (notification) =>
      notification != null && notification.isRead !== true,
  ).length

  let markAsRead = async (notificationId) => {
    let hasValidNotificationId =
      notificationId != null && String(notificationId).trim() !== ''

    if (!hasValidNotificationId || activeUserKey === '') {
      return
    }

    let normalizedNotificationId = String(notificationId).trim()

    if (pendingNotificationIdsRef.current.has(normalizedNotificationId)) {
      return
    }

    pendingNotificationIdsRef.current.add(normalizedNotificationId)
    let userKeyAtRequest = activeUserKey
    setError('')

    try {
      await markNotificationAsRead(notificationId)

      if (
        !isMountedRef.current ||
        activeUserKeyRef.current !== userKeyAtRequest
      ) {
        return
      }

      setNotifications((currentNotifications) =>
        Array.isArray(currentNotifications)
          ? currentNotifications.map((notification) =>
              notification != null &&
              notification.id != null &&
              String(notification.id).trim() === normalizedNotificationId
                ? { ...notification, isRead: true }
                : notification,
            )
          : [],
      )
    } catch {
      if (
        isMountedRef.current &&
        activeUserKeyRef.current === userKeyAtRequest
      ) {
        setError(
          'Unable to mark notification as read. Please try again later.',
        )
      }
    } finally {
      pendingNotificationIdsRef.current.delete(normalizedNotificationId)
    }
  }

  let notificationValue = {
    notifications,
    unreadCount,
    loading,
    error,
    toast,
    refreshNotifications,
    markAsRead,
    dismissToast,
  }

  return (
    <NotificationContext.Provider value={notificationValue}>
      {children}
      {toast != null &&
        typeof document !== 'undefined' &&
        createPortal(
          <NotificationToast
            message={toast.message}
            type={toast.type}
            onClose={dismissToast}
          />,
          document.body,
        )}
    </NotificationContext.Provider>
  )
}
