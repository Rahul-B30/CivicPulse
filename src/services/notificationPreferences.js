let NOTIFICATION_PREFERENCES_STORAGE_KEY =
  'civicpulse_notification_preferences'

let NOTIFICATION_TYPES = [
  'submitted',
  'assigned',
  'status updated',
  'resolved',
  'comment',
]

function getDefaultNotificationPreferences() {
  let defaultPreferences = {}

  NOTIFICATION_TYPES.forEach((type) => {
    defaultPreferences[type] = true
  })

  return defaultPreferences
}

function normalizeNotificationPreferences(preferences) {
  let normalizedPreferences = getDefaultNotificationPreferences()

  if (
    preferences == null ||
    typeof preferences !== 'object' ||
    Array.isArray(preferences)
  ) {
    return normalizedPreferences
  }

  NOTIFICATION_TYPES.forEach((type) => {
    if (preferences[type] === false) {
      normalizedPreferences[type] = false
    }
  })

  return normalizedPreferences
}

function normalizeUserId(userId) {
  if (userId == null) {
    return ''
  }

  return String(userId).trim()
}

function readPreferencesStore() {
  if (typeof localStorage === 'undefined') {
    return {}
  }

  try {
    let storedPreferences = localStorage.getItem(
      NOTIFICATION_PREFERENCES_STORAGE_KEY,
    )

    if (!storedPreferences) {
      return {}
    }

    let parsedPreferences = JSON.parse(storedPreferences)

    if (
      parsedPreferences == null ||
      typeof parsedPreferences !== 'object' ||
      Array.isArray(parsedPreferences)
    ) {
      return {}
    }

    return parsedPreferences
  } catch {
    return {}
  }
}

function readNotificationPreferences(userId) {
  let normalizedUserId = normalizeUserId(userId)

  if (normalizedUserId === '') {
    return getDefaultNotificationPreferences()
  }

  let preferencesStore = readPreferencesStore()

  if (
    !Object.prototype.hasOwnProperty.call(
      preferencesStore,
      normalizedUserId,
    )
  ) {
    return getDefaultNotificationPreferences()
  }

  return normalizeNotificationPreferences(
    preferencesStore[normalizedUserId],
  )
}

function saveNotificationPreferences(userId, preferences) {
  let normalizedUserId = normalizeUserId(userId)

  if (
    normalizedUserId === '' ||
    typeof localStorage === 'undefined'
  ) {
    return null
  }

  let preferencesStore = readPreferencesStore()
  let normalizedPreferences =
    normalizeNotificationPreferences(preferences)
  let updatedPreferences = {
    ...preferencesStore,
    [normalizedUserId]: normalizedPreferences,
  }

  try {
    localStorage.setItem(
      NOTIFICATION_PREFERENCES_STORAGE_KEY,
      JSON.stringify(updatedPreferences),
    )
  } catch {
    return null
  }

  return normalizedPreferences
}

function updateNotificationPreferences(userId, updates) {
  let currentPreferences = readNotificationPreferences(userId)
  let updatedPreferences = { ...currentPreferences }

  if (
    updates != null &&
    typeof updates === 'object' &&
    !Array.isArray(updates)
  ) {
    NOTIFICATION_TYPES.forEach((type) => {
      if (Object.prototype.hasOwnProperty.call(updates, type)) {
        updatedPreferences[type] = updates[type] !== false
      }
    })
  }

  return saveNotificationPreferences(userId, updatedPreferences)
}

function isNotificationTypeEnabled(preferences, type) {
  let normalizedType = String(type || '').trim()

  if (!NOTIFICATION_TYPES.includes(normalizedType)) {
    return true
  }

  if (
    preferences == null ||
    typeof preferences !== 'object' ||
    Array.isArray(preferences)
  ) {
    return true
  }

  return preferences[normalizedType] !== false
}

export {
  NOTIFICATION_PREFERENCES_STORAGE_KEY,
  NOTIFICATION_TYPES,
  getDefaultNotificationPreferences,
  normalizeNotificationPreferences,
  readNotificationPreferences,
  saveNotificationPreferences,
  updateNotificationPreferences,
  isNotificationTypeEnabled,
}

export default {
  NOTIFICATION_PREFERENCES_STORAGE_KEY,
  NOTIFICATION_TYPES,
  getDefaultNotificationPreferences,
  normalizeNotificationPreferences,
  readNotificationPreferences,
  saveNotificationPreferences,
  updateNotificationPreferences,
  isNotificationTypeEnabled,
}
