import api from '../../services/api.js'

let validRecipientRoles = ['citizen', 'admin', 'officer']
let validNotificationTypes = [
  'submitted',
  'assigned',
  'status updated',
  'resolved',
  'comment',
]
let registeredUsersStorageKey = 'civicpulse_users'

function hasValue(value) {
  return value != null && String(value).trim() !== ''
}

function normalizeId(value) {
  if (value == null) {
    return ''
  }

  return String(value).trim()
}

function normalizeStatusValue(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function formatStatusLabel(value) {
  let normalizedStatus = normalizeStatusValue(value)

  if (normalizedStatus === '') {
    return 'Unknown'
  }

  return normalizedStatus
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function getComplaintTitle(complaint) {
  if (
    complaint != null &&
    complaint.title != null &&
    String(complaint.title).trim() !== ''
  ) {
    return String(complaint.title).trim()
  }

  return 'Untitled Complaint'
}

function getComplaintDetailsSummary(complaint) {
  if (complaint == null) {
    return ''
  }

  let details = []

  if (hasValue(complaint.category)) {
    details.push(`Category: ${String(complaint.category).trim()}`)
  }

  if (hasValue(complaint.priority)) {
    details.push(`Priority: ${String(complaint.priority).trim()}`)
  }

  if (hasValue(complaint.location)) {
    details.push(`Location: ${String(complaint.location).trim()}`)
  }

  if (details.length === 0) {
    return ''
  }

  return ` ${details.join('; ')}.`
}

function addRecipient(recipients, seenKeys, recipientId, recipientRole) {
  let normalizedRecipientId = normalizeId(recipientId)
  let normalizedRecipientRole = normalizeId(recipientRole)

  if (
    normalizedRecipientId === '' ||
    normalizedRecipientRole === ''
  ) {
    return
  }

  let recipientKey = `${normalizedRecipientRole}:${normalizedRecipientId}`

  if (seenKeys.has(recipientKey)) {
    return
  }

  seenKeys.add(recipientKey)
  recipients.push({
    id: normalizedRecipientId,
    role: normalizedRecipientRole,
  })
}

function readStoredAdministrators() {
  let recipients = []
  let seenKeys = new Set()

  if (typeof localStorage === 'undefined') {
    return recipients
  }

  try {
    let storedUsers = localStorage.getItem(registeredUsersStorageKey)

    if (!storedUsers) {
      return recipients
    }

    let parsedUsers = JSON.parse(storedUsers)

    if (!Array.isArray(parsedUsers)) {
      return recipients
    }

    parsedUsers.forEach((storedUser) => {
      if (
        storedUser != null &&
        normalizeId(storedUser.role).toLowerCase() === 'admin'
      ) {
        addRecipient(recipients, seenKeys, storedUser.id, 'admin')
      }
    })
  } catch {
    return []
  }

  return recipients
}

function fetchAdministrators() {
  let recipients = readStoredAdministrators()
  let seenKeys = new Set()

  recipients.forEach((recipient) => {
    seenKeys.add(`${recipient.role}:${recipient.id}`)
  })

  if (typeof api.get !== 'function') {
    return Promise.resolve(recipients)
  }

  try {
    return Promise.resolve(api.get('/users'))
      .then((response) => {
        let users = Array.isArray(response?.data) ? response.data : []

        users.forEach((storedUser) => {
          if (
            storedUser != null &&
            normalizeId(storedUser.role).toLowerCase() === 'admin'
          ) {
            addRecipient(recipients, seenKeys, storedUser.id, 'admin')
          }
        })

        return recipients
      })
      .catch(() => recipients)
  } catch {
    return Promise.resolve(recipients)
  }
}

function createNotificationsSafely(notificationDataList) {
  let notifications = Array.isArray(notificationDataList)
    ? notificationDataList
    : []
  let requests = notifications.map((notificationData) => {
    try {
      return createNotification(notificationData).catch(() => null)
    } catch {
      return Promise.resolve(null)
    }
  })

  return Promise.all(requests).then(() => undefined)
}

function getNotificationValidationMessage(notificationData) {
  if (
    notificationData == null ||
    typeof notificationData !== 'object' ||
    Array.isArray(notificationData)
  ) {
    return 'Notification data must be an object.'
  }

  if (!hasValue(notificationData.recipientId)) {
    return 'Recipient ID is required.'
  }

  if (!hasValue(notificationData.recipientRole)) {
    return 'Recipient role is required.'
  }

  let recipientRole = String(notificationData.recipientRole).trim()

  if (!validRecipientRoles.includes(recipientRole)) {
    return 'Recipient role must be citizen, admin, or officer.'
  }

  if (!hasValue(notificationData.complaintId)) {
    return 'Complaint ID is required.'
  }

  if (!hasValue(notificationData.type)) {
    return 'Notification type is required.'
  }

  let notificationType = String(notificationData.type).trim()

  if (!validNotificationTypes.includes(notificationType)) {
    return 'Notification type must be submitted, assigned, status updated, resolved, or comment.'
  }

  if (!hasValue(notificationData.title)) {
    return 'Notification title is required.'
  }

  if (!hasValue(notificationData.message)) {
    return 'Notification message is required.'
  }

  return ''
}

function fetchNotifications() {
  return api.get('/notifications').then((response) => {
    return Array.isArray(response.data) ? response.data : []
  })
}

function createNotification(notificationData) {
  let validationMessage =
    getNotificationValidationMessage(notificationData)

  if (validationMessage !== '') {
    return Promise.reject(new Error(validationMessage))
  }

  let createdAt =
    notificationData.createdAt != null &&
    String(notificationData.createdAt).trim() !== ''
      ? String(notificationData.createdAt)
      : new Date().toISOString()

  let notificationPayload = {
    recipientId: String(notificationData.recipientId).trim(),
    recipientRole: String(notificationData.recipientRole).trim(),
    complaintId: String(notificationData.complaintId).trim(),
    type: String(notificationData.type).trim(),
    title: String(notificationData.title).trim(),
    message: String(notificationData.message).trim(),
    isRead:
      typeof notificationData.isRead === 'boolean'
        ? notificationData.isRead
        : false,
    createdAt: createdAt,
  }

  return api
    .post('/notifications', notificationPayload)
    .then((response) => response.data)
}

function markNotificationAsRead(notificationId) {
  if (!hasValue(notificationId)) {
    return Promise.reject(new Error('Notification ID is required.'))
  }

  let normalizedId = String(notificationId).trim()

  return api
    .patch(`/notifications/${encodeURIComponent(normalizedId)}`, {
      isRead: true,
    })
    .then((response) => response.data)
}

function notifyComplaintSubmitted(complaint) {
  if (complaint == null) {
    return Promise.resolve()
  }

  let complaintId = normalizeId(complaint.id)

  if (complaintId === '') {
    return Promise.resolve()
  }

  let complaintTitle = getComplaintTitle(complaint)

  return fetchAdministrators()
    .then((administrators) => {
      let notifications = administrators.map((administrator) => ({
        recipientId: administrator.id,
        recipientRole: administrator.role,
        complaintId: complaintId,
        type: 'submitted',
        title: `New complaint submitted: ${complaintTitle}`,
        message: `Complaint #${complaintId} "${complaintTitle}" has been submitted and is awaiting review.`,
        isRead: false,
      }))

      return createNotificationsSafely(notifications)
    })
    .catch(() => undefined)
}

function notifyComplaintAssigned(complaint, actor) {
  if (complaint == null) {
    return Promise.resolve()
  }

  let complaintId = normalizeId(complaint.id)
  let officerId = normalizeId(complaint.assignedTo)

  if (complaintId === '' || officerId === '') {
    return Promise.resolve()
  }

  let actorId = normalizeId(actor?.id)

  if (actorId !== '' && actorId === officerId) {
    return Promise.resolve()
  }

  let complaintTitle = getComplaintTitle(complaint)
  let detailsSummary = getComplaintDetailsSummary(complaint)

  return createNotificationsSafely([
    {
      recipientId: officerId,
      recipientRole: 'officer',
      complaintId: complaintId,
      type: 'assigned',
      title: `New complaint assigned: ${complaintTitle}`,
      message: `Complaint #${complaintId} "${complaintTitle}" has been assigned to you.${detailsSummary}`,
      isRead: false,
    },
  ])
}

function notifyComplaintStatusChanged(
  previousComplaint,
  updatedComplaint,
  actor,
) {
  let previousData =
    previousComplaint != null && typeof previousComplaint === 'object'
      ? previousComplaint
      : {}
  let updatedData =
    updatedComplaint != null && typeof updatedComplaint === 'object'
      ? updatedComplaint
      : {}
  let complaint = { ...previousData, ...updatedData }
  let previousStatus = normalizeStatusValue(previousData.status)
  let nextStatus = normalizeStatusValue(complaint.status)

  if (previousStatus === nextStatus) {
    return Promise.resolve()
  }

  let complaintId = normalizeId(complaint.id)

  if (complaintId === '') {
    return Promise.resolve()
  }

  let actorId = normalizeId(actor?.id)
  let actorRole = normalizeId(actor?.role).toLowerCase()
  let recipients = []
  let seenRecipientKeys = new Set()
  let ownerId = normalizeId(complaint.userId)

  if (ownerId !== '' && ownerId !== actorId) {
    addRecipient(recipients, seenRecipientKeys, ownerId, 'citizen')
  }

  let assignedOfficerId = normalizeId(complaint.assignedTo)

  if (
    actorRole === 'admin' &&
    assignedOfficerId !== '' &&
    assignedOfficerId !== actorId
  ) {
    addRecipient(
      recipients,
      seenRecipientKeys,
      assignedOfficerId,
      'officer',
    )
  }

  if (recipients.length === 0) {
    return Promise.resolve()
  }

  let isResolved = nextStatus === 'resolved'
  let notificationType = isResolved ? 'resolved' : 'status updated'
  let complaintTitle = getComplaintTitle(complaint)
  let notificationTitle = isResolved
    ? `Complaint resolved: ${complaintTitle}`
    : `Complaint status updated: ${complaintTitle}`
  let notificationMessage = isResolved
    ? `Complaint #${complaintId} "${complaintTitle}" has been marked as resolved.`
    : `Complaint #${complaintId} "${complaintTitle}" status changed from ${formatStatusLabel(previousStatus)} to ${formatStatusLabel(nextStatus)}.`
  let notifications = recipients.map((recipient) => ({
    recipientId: recipient.id,
    recipientRole: recipient.role,
    complaintId: complaintId,
    type: notificationType,
    title: notificationTitle,
    message: notificationMessage,
    isRead: false,
  }))

  return createNotificationsSafely(notifications)
}

export {
  fetchNotifications,
  createNotification,
  markNotificationAsRead,
  notifyComplaintSubmitted,
  notifyComplaintAssigned,
  notifyComplaintStatusChanged,
}

export default {
  fetchNotifications,
  createNotification,
  markNotificationAsRead,
  notifyComplaintSubmitted,
  notifyComplaintAssigned,
  notifyComplaintStatusChanged,
}
