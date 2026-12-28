import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthContext } from '../../context/AuthContext.jsx'
import {
  getComplaintDraftStorageKey,
} from '../../services/complaintDraft.js'
import api from '../../services/api.js'
import ComplaintForm from './ComplaintForm.jsx'

vi.mock('../../services/api.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

let TEST_USER = {
  id: 'citizen-geocoding-fallback-test',
  name: 'Fallback Test Citizen',
  email: 'fallback.test@example.com',
  role: 'citizen',
}

let TEST_TITLE = 'Geocoding fallback test complaint'
let TEST_DESCRIPTION =
  'This complaint verifies submission when address lookup is unavailable.'
let TEST_DRAFT_STORAGE_KEY = getComplaintDraftStorageKey(TEST_USER.id)

function createDeferred() {
  let resolve
  let reject
  let promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })

  return {
    promise,
    resolve,
    reject,
  }
}

async function exerciseGeocodingFailureFallback({
  address,
  failGeocoding,
}) {
  let user = userEvent.setup()
  let geocodingRequest = createDeferred()
  let complaintPost = createDeferred()
  let capturedComplaintPayload = null

  let fetchMock = vi.fn(() => geocodingRequest.promise)
  vi.stubGlobal('fetch', fetchMock)

  api.get.mockResolvedValue({ data: [] })
  api.post.mockImplementation((url, payload) => {
    if (url === '/complaints') {
      capturedComplaintPayload = payload
      return complaintPost.promise
    }

    return Promise.reject(new Error(`Unexpected POST request: ${url}`))
  })

  render(
    <AuthContext.Provider value={{ user: TEST_USER }}>
      <ComplaintForm />
    </AuthContext.Provider>,
  )

  await user.selectOptions(screen.getByLabelText('Category'), 'Roads')
  await user.click(screen.getByRole('button', { name: 'Next' }))

  await user.type(screen.getByLabelText('Complaint Title'), TEST_TITLE)
  await user.type(screen.getByLabelText('Description'), TEST_DESCRIPTION)
  await user.selectOptions(screen.getByLabelText('Priority'), 'High')
  await user.click(screen.getByRole('button', { name: 'Next' }))

  await user.type(screen.getByLabelText('Location / Address'), address)
  await user.click(screen.getByRole('button', { name: 'Next' }))

  expect(screen.getByText('Step 4 of 4')).toBeInTheDocument()

  await user.click(
    screen.getByRole('button', { name: 'Submit Complaint' }),
  )

  let confirmationDialog = screen.getByRole('dialog', {
    name: 'Confirm Complaint Submission',
  })
  await user.click(
    within(confirmationDialog).getByRole('button', { name: 'Confirm' }),
  )

  expect(screen.getByText('Submitting complaint...')).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: 'Submit Complaint' }),
  ).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

  // The geocoding service caches by normalized address and spaces unique
  // lookups by 1100 ms. Unique test addresses and this timeout keep the tests
  // deterministic regardless of test execution order.
  await waitFor(
    () => {
      expect(fetchMock).toHaveBeenCalledTimes(1)
    },
    { timeout: 3000 },
  )

  let requestUrl = fetchMock.mock.calls[0][0]
  let parsedUrl = new URL(requestUrl)

  expect(parsedUrl.origin + parsedUrl.pathname).toBe(
    'https://nominatim.openstreetmap.org/search',
  )
  expect(parsedUrl.searchParams.get('format')).toBe('jsonv2')
  expect(parsedUrl.searchParams.get('limit')).toBe('1')
  expect(parsedUrl.searchParams.get('q')).toBe(address)
  expect(requestUrl).toContain(`q=${encodeURIComponent(address)}`)
  expect(fetchMock.mock.calls[0][1]).toEqual(
    expect.objectContaining({
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    }),
  )

  let submitButton = screen.getByRole('button', {
    name: 'Submit Complaint',
  })
  let complaintForm = document.querySelector('.complaint-form')

  fireEvent.click(submitButton)
  fireEvent.submit(complaintForm)

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(api.post).not.toHaveBeenCalled()
  expect(fetchMock).toHaveBeenCalledTimes(1)

  failGeocoding(geocodingRequest)

  await waitFor(() => {
    expect(api.post).toHaveBeenCalledWith(
      '/complaints',
      expect.any(Object),
    )
  })
  expect(api.post).toHaveBeenCalledTimes(1)
  expect(capturedComplaintPayload).toMatchObject({
    title: TEST_TITLE,
    category: 'Roads',
    description: TEST_DESCRIPTION,
    priority: 'high',
    location: address,
    latitude: null,
    longitude: null,
    status: 'reported',
    userId: TEST_USER.id,
    assignedTo: null,
    votes: 0,
  })
  expect(typeof capturedComplaintPayload.createdAt).toBe('string')
  expect(Object.keys(capturedComplaintPayload).sort()).toEqual([
    'assignedTo',
    'category',
    'createdAt',
    'description',
    'latitude',
    'location',
    'longitude',
    'priority',
    'status',
    'title',
    'userId',
    'votes',
  ])

  expect(screen.getByText('Submitting complaint...')).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: 'Submit Complaint' }),
  ).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

  fireEvent.submit(document.querySelector('.complaint-form'))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(api.post).toHaveBeenCalledTimes(1)
  expect(fetchMock).toHaveBeenCalledTimes(1)

  complaintPost.resolve({
    data: {
      ...capturedComplaintPayload,
      id: 'mock-complaint-id',
    },
  })

  await waitFor(() => {
    expect(
      screen.getByText('Complaint submitted successfully.'),
    ).toBeInTheDocument()
  })
  expect(screen.getByText('Step 1 of 4')).toBeInTheDocument()
  expect(screen.queryByText('Submitting complaint...')).not.toBeInTheDocument()
  expect(screen.getByLabelText('Category')).toHaveValue('')
  expect(api.post).toHaveBeenCalledTimes(1)
  expect(fetchMock).toHaveBeenCalledTimes(1)

  await waitFor(() => {
    expect(localStorage.getItem(TEST_DRAFT_STORAGE_KEY)).toBeNull()
  })
}

describe('ComplaintForm Nominatim geocoding fallback', () => {
  beforeEach(() => {
    localStorage.clear()
    api.get.mockReset()
    api.post.mockReset()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.resetAllMocks()
    localStorage.clear()
  })

  it(
    'submits address-only when the Nominatim request is rejected',
    async () => {
      await exerciseGeocodingFailureFallback({
        address: '123 Network Failure Street, Hyderabad',
        failGeocoding: (geocodingRequest) => {
          geocodingRequest.reject(new TypeError('Failed to fetch'))
        },
      })
    },
    10000,
  )

  it(
    'submits address-only when Nominatim returns HTTP 503',
    async () => {
      await exerciseGeocodingFailureFallback({
        address: '456 HTTP Failure Avenue, Bengaluru',
        failGeocoding: (geocodingRequest) => {
          geocodingRequest.resolve({
            ok: false,
            status: 503,
            statusText: 'Service Unavailable',
            json: vi.fn(),
          })
        },
      })
    },
    10000,
  )
})
