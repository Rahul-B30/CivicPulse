let COMPLAINT_DRAFT_STORAGE_PREFIX = 'civicpulse_complaint_draft'
let COMPLAINT_DRAFT_VERSION = 1
let DRAFT_CATEGORIES = [
  'Roads',
  'Water',
  'Electricity',
  'Garbage',
  'Drainage',
  'Other',
]
let DRAFT_PRIORITIES = ['Low', 'Medium', 'High']
let MIN_CURRENT_STEP = 1
let MAX_CURRENT_STEP = 4

function normalizeUserId(userId) {
  if (userId == null) {
    return ''
  }

  return String(userId).trim()
}

function getComplaintDraftStorageKey(userId) {
  let normalizedUserId = normalizeUserId(userId)

  if (normalizedUserId === '') {
    return ''
  }

  return `${COMPLAINT_DRAFT_STORAGE_PREFIX}:${normalizedUserId}`
}

function isPlainObject(value) {
  return value != null && typeof value === 'object' && !Array.isArray(value)
}

function normalizeText(value) {
  return typeof value === 'string' ? value : ''
}

function normalizeCategory(category) {
  return DRAFT_CATEGORIES.includes(category) ? category : ''
}

function normalizePriority(priority) {
  return DRAFT_PRIORITIES.includes(priority) ? priority : ''
}

function isValidCoordinate(value, minimum, maximum) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= minimum &&
    value <= maximum
  )
}

function normalizeCoordinates(latitude, longitude) {
  let hasValidLatitude = isValidCoordinate(latitude, -90, 90)
  let hasValidLongitude = isValidCoordinate(longitude, -180, 180)

  if (!hasValidLatitude || !hasValidLongitude) {
    return {
      latitude: null,
      longitude: null,
    }
  }

  return {
    latitude: latitude,
    longitude: longitude,
  }
}

function normalizeCurrentStep(currentStep) {
  if (
    !Number.isInteger(currentStep) ||
    currentStep < MIN_CURRENT_STEP ||
    currentStep > MAX_CURRENT_STEP
  ) {
    return MIN_CURRENT_STEP
  }

  return currentStep
}

function normalizeDraftFields(draft) {
  let coordinates = normalizeCoordinates(draft.latitude, draft.longitude)

  return {
    version: COMPLAINT_DRAFT_VERSION,
    savedAt: typeof draft.savedAt === 'string' ? draft.savedAt : '',
    category: normalizeCategory(draft.category),
    title: normalizeText(draft.title),
    description: normalizeText(draft.description),
    priority: normalizePriority(draft.priority),
    location: normalizeText(draft.location),
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
    currentStep: normalizeCurrentStep(draft.currentStep),
  }
}

function isEntirelyEmptyDraft(draft) {
  return (
    String(draft.category || '').trim() === '' &&
    String(draft.title || '').trim() === '' &&
    String(draft.description || '').trim() === '' &&
    String(draft.priority || '').trim() === '' &&
    String(draft.location || '').trim() === '' &&
    draft.latitude === null &&
    draft.longitude === null
  )
}

function removeDraftByStorageKey(storageKey) {
  try {
    localStorage.removeItem(storageKey)
    return true
  } catch {
    return false
  }
}

function readComplaintDraft(userId) {
  let storageKey = getComplaintDraftStorageKey(userId)

  if (storageKey === '' || typeof localStorage === 'undefined') {
    return null
  }

  let storedDraft

  try {
    storedDraft = localStorage.getItem(storageKey)
  } catch {
    return null
  }

  if (!storedDraft) {
    return null
  }

  let parsedDraft

  try {
    parsedDraft = JSON.parse(storedDraft)
  } catch {
    removeDraftByStorageKey(storageKey)
    return null
  }

  if (
    !isPlainObject(parsedDraft) ||
    parsedDraft.version !== COMPLAINT_DRAFT_VERSION
  ) {
    removeDraftByStorageKey(storageKey)
    return null
  }

  let normalizedDraft = normalizeDraftFields(parsedDraft)

  if (isEntirelyEmptyDraft(normalizedDraft)) {
    removeDraftByStorageKey(storageKey)
    return null
  }

  return normalizedDraft
}

function saveComplaintDraft(userId, draft) {
  let storageKey = getComplaintDraftStorageKey(userId)

  if (
    storageKey === '' ||
    typeof localStorage === 'undefined' ||
    !isPlainObject(draft)
  ) {
    return null
  }

  let normalizedDraft = normalizeDraftFields(draft)
  normalizedDraft.savedAt = new Date().toISOString()

  if (isEntirelyEmptyDraft(normalizedDraft)) {
    clearComplaintDraft(userId)
    return null
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(normalizedDraft))
  } catch {
    return null
  }

  return normalizedDraft
}

function clearComplaintDraft(userId) {
  let storageKey = getComplaintDraftStorageKey(userId)

  if (storageKey === '' || typeof localStorage === 'undefined') {
    return false
  }

  return removeDraftByStorageKey(storageKey)
}

export {
  COMPLAINT_DRAFT_STORAGE_PREFIX,
  COMPLAINT_DRAFT_VERSION,
  getComplaintDraftStorageKey,
  readComplaintDraft,
  saveComplaintDraft,
  clearComplaintDraft,
}

export default {
  COMPLAINT_DRAFT_STORAGE_PREFIX,
  COMPLAINT_DRAFT_VERSION,
  getComplaintDraftStorageKey,
  readComplaintDraft,
  saveComplaintDraft,
  clearComplaintDraft,
}
