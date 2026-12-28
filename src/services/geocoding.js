let NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search'
let MINIMUM_REQUEST_INTERVAL_MS = 1100
let REQUEST_TIMEOUT_MS = 8000

let NOMINATIM_ATTRIBUTION = {
  serviceName: 'Nominatim',
  serviceUrl: 'https://nominatim.openstreetmap.org/',
  dataName: 'OpenStreetMap contributors',
  dataUrl: 'https://www.openstreetmap.org/copyright',
}

let geocodingCache = new Map()
let inFlightRequests = new Map()
let lastRequestStartedAt = 0
let requestQueue = Promise.resolve()

function createEmptyCoordinates() {
  return {
    latitude: null,
    longitude: null,
  }
}

function normalizeAddressText(address) {
  return String(address || '')
    .trim()
    .replace(/\s+/g, ' ')
}

function normalizeAddressCacheKey(address) {
  return normalizeAddressText(address).toLowerCase()
}

function parseCoordinate(value) {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value !== 'number' && typeof value !== 'string') {
    return null
  }

  if (typeof value === 'string' && value.trim() === '') {
    return null
  }

  let numericValue = Number(value)

  return Number.isFinite(numericValue) ? numericValue : null
}

function hasValidCoordinates(latitudeValue, longitudeValue) {
  let latitude = parseCoordinate(latitudeValue)
  let longitude = parseCoordinate(longitudeValue)

  if (latitude === null || longitude === null) {
    return false
  }

  return (
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  )
}

function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds)
  })
}

function scheduleRequest(task) {
  let queuedRequest = requestQueue.then(() => {
    let elapsed = Date.now() - lastRequestStartedAt
    let waitTime =
      lastRequestStartedAt > 0 && elapsed < MINIMUM_REQUEST_INTERVAL_MS
        ? MINIMUM_REQUEST_INTERVAL_MS - elapsed
        : 0

    if (waitTime > 0) {
      return wait(waitTime).then(() => {
        lastRequestStartedAt = Date.now()
        return task()
      })
    }

    lastRequestStartedAt = Date.now()
    return task()
  })

  requestQueue = queuedRequest.catch(() => undefined)

  return queuedRequest
}

function parseNominatimResponse(data) {
  if (!Array.isArray(data) || data.length === 0) {
    return createEmptyCoordinates()
  }

  let firstResult = data[0]
  let latitude = parseCoordinate(firstResult?.lat)
  let longitude = parseCoordinate(firstResult?.lon)

  if (!hasValidCoordinates(latitude, longitude)) {
    return createEmptyCoordinates()
  }

  return {
    latitude: latitude,
    longitude: longitude,
  }
}

function requestNominatim(address) {
  return scheduleRequest(() => {
    let controller = new AbortController()
    let timeoutId = null
    let timeoutPromise = new Promise((resolve) => {
      timeoutId = setTimeout(() => {
        controller.abort()
        resolve(createEmptyCoordinates())
      }, REQUEST_TIMEOUT_MS)
    })

    let requestUrl = `${NOMINATIM_SEARCH_URL}?format=jsonv2&limit=1&q=${encodeURIComponent(address)}`
    let requestPromise = fetch(requestUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response || !response.ok) {
          return null
        }

        return response.json()
      })
      .then((data) => {
        return parseNominatimResponse(data)
      })
      .catch(() => {
        return createEmptyCoordinates()
      })

    return Promise.race([requestPromise, timeoutPromise]).finally(() => {
      clearTimeout(timeoutId)
    })
  })
}

function resolveAddressCoordinates(address) {
  let normalizedAddress = normalizeAddressText(address)
  let cacheKey = normalizeAddressCacheKey(address)

  if (cacheKey === '') {
    return Promise.resolve(createEmptyCoordinates())
  }

  if (geocodingCache.has(cacheKey)) {
    let cachedCoordinates = geocodingCache.get(cacheKey)

    return Promise.resolve({
      latitude: cachedCoordinates.latitude,
      longitude: cachedCoordinates.longitude,
    })
  }

  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey)
  }

  let requestPromise = requestNominatim(normalizedAddress)
    .then((coordinates) => {
      let resolvedCoordinates = coordinates || createEmptyCoordinates()
      geocodingCache.set(cacheKey, resolvedCoordinates)
      inFlightRequests.delete(cacheKey)

      return {
        latitude: resolvedCoordinates.latitude,
        longitude: resolvedCoordinates.longitude,
      }
    })
    .catch(() => {
      let fallbackCoordinates = createEmptyCoordinates()
      geocodingCache.set(cacheKey, fallbackCoordinates)
      inFlightRequests.delete(cacheKey)

      return {
        latitude: null,
        longitude: null,
      }
    })

  inFlightRequests.set(cacheKey, requestPromise)

  return requestPromise
}

export { NOMINATIM_ATTRIBUTION, resolveAddressCoordinates }

export default {
  NOMINATIM_ATTRIBUTION,
  resolveAddressCoordinates,
}
