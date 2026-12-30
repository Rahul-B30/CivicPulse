import { useContext, useMemo, useState, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import useDebounce from '../../hooks/useDebounce'
import usePagination from '../../hooks/usePagination'
import api from '../../services/api.js'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import '../../css/ComplaintList.css'

let CATEGORY_OPTIONS = [
  'Roads',
  'Water',
  'Electricity',
  'Garbage',
  'Drainage',
  'Other',
]

let LIST_PAGE_SIZE = 5
let GRID_PAGE_SIZE = 6
let STATUS_OPTIONS = ['Reported', 'In Progress', 'Resolved', 'Rejected']
let PRIORITY_OPTIONS = ['Low', 'Medium', 'High']
let DEFAULT_STATUS_FILTER = 'All Statuses'
let DEFAULT_PRIORITY_FILTER = 'All Priorities'
let FILTER_PARAM_NAMES = ['search', 'category', 'status', 'priority']

function normalizeStatus(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
}

function getCanonicalCategories(categories) {
  let normalizedCategories = new Set(
    (Array.isArray(categories) ? categories : []).map((category) =>
      String(category || '').trim().toLowerCase(),
    ),
  )

  return CATEGORY_OPTIONS.filter((category) =>
    normalizedCategories.has(category.toLowerCase()),
  )
}

function findCanonicalOption(value, options) {
  let normalizedValue = normalizeStatus(value)

  if (normalizedValue === '') {
    return ''
  }

  return (
    options.find((option) => normalizeStatus(option) === normalizedValue) || ''
  )
}

function getFiltersFromSearchParams(searchParams) {
  let search = String(searchParams.get('search') || '').trim()
  let categories = getCanonicalCategories(searchParams.getAll('category'))
  let statusFilter =
    findCanonicalOption(searchParams.get('status'), STATUS_OPTIONS) ||
    DEFAULT_STATUS_FILTER
  let priorityFilter =
    findCanonicalOption(searchParams.get('priority'), PRIORITY_OPTIONS) ||
    DEFAULT_PRIORITY_FILTER

  return {
    search,
    categories,
    statusFilter,
    priorityFilter,
  }
}

function createSearchParamsWithFilters(currentSearchParams, filters) {
  let nextSearchParams = new URLSearchParams(currentSearchParams)

  FILTER_PARAM_NAMES.forEach((paramName) => {
    nextSearchParams.delete(paramName)
  })

  let search = String(filters.search || '').trim()

  if (search !== '') {
    nextSearchParams.set('search', search)
  }

  let categories = getCanonicalCategories(filters.categories)

  categories.forEach((category) => {
    nextSearchParams.append('category', category)
  })

  let statusFilter = findCanonicalOption(
    filters.statusFilter,
    STATUS_OPTIONS,
  )

  if (statusFilter !== '') {
    nextSearchParams.set('status', statusFilter)
  }

  let priorityFilter = findCanonicalOption(
    filters.priorityFilter,
    PRIORITY_OPTIONS,
  )

  if (priorityFilter !== '') {
    nextSearchParams.set('priority', priorityFilter)
  }

  return nextSearchParams
}

function getComplaintTimestamp(complaint) {
  if (!complaint || complaint.createdAt == null) {
    return null
  }

  let timestamp = Date.parse(String(complaint.createdAt))
  return Number.isNaN(timestamp) ? null : timestamp
}

function compareComplaintIds(firstComplaint, secondComplaint) {
  let firstId =
    firstComplaint && firstComplaint.id != null ? String(firstComplaint.id) : ''
  let secondId =
    secondComplaint && secondComplaint.id != null
      ? String(secondComplaint.id)
      : ''

  return firstId.localeCompare(secondId)
}

function normalizeVoteCount(value) {
  let voteCount = Number(value)

  if (!Number.isFinite(voteCount) || voteCount < 0) {
    return 0
  }

  return Math.floor(voteCount)
}

function compareComplaintsByNewestDate(firstComplaint, secondComplaint) {
  let firstTimestamp = getComplaintTimestamp(firstComplaint)
  let secondTimestamp = getComplaintTimestamp(secondComplaint)

  if (firstTimestamp == null && secondTimestamp == null) {
    return compareComplaintIds(firstComplaint, secondComplaint)
  }

  if (firstTimestamp == null) {
    return 1
  }

  if (secondTimestamp == null) {
    return -1
  }

  if (firstTimestamp === secondTimestamp) {
    return compareComplaintIds(firstComplaint, secondComplaint)
  }

  return secondTimestamp - firstTimestamp
}

function ComplaintList() {
  let { user } = useContext(AuthContext)
  let [searchParams, setSearchParams] = useSearchParams()
  let urlFilters = useMemo(
    () => getFiltersFromSearchParams(searchParams),
    [searchParams],
  )
  let categoriesKey = String(urlFilters.categories)
  let selectedCategories =
    categoriesKey === '' ? [] : categoriesKey.split(',')
  let urlSearch = urlFilters.search
  let searchParamsSnapshot = searchParams.toString()
  let canonicalSearchQuery = createSearchParamsWithFilters(
    searchParams,
    urlFilters,
  ).toString()
  let [complaints, setComplaints] = useState([])
  let [loading, setLoading] = useState(true)
  let [error, setError] = useState('')
  let [searchTerm, setSearchTerm] = useState(urlSearch)
  let [sortOrder, setSortOrder] = useState('newest')
  let [viewMode, setViewMode] = useState('list')
  let debouncedSearchTerm = useDebounce(searchTerm, 300)
  let pendingLocalSearchRef = useRef(null)
  let currentUrlSearchRef = useRef(urlSearch)
  let lastProcessedDebouncedSearchRef = useRef(urlSearch)
  let statusFilter = urlFilters.statusFilter
  let priorityFilter = urlFilters.priorityFilter

  useEffect(() => {
    api
      .get('/complaints')
      .then((response) => {
        let complaintData = Array.isArray(response.data) ? response.data : []
        setComplaints(complaintData)
        setError('')
        setLoading(false)
      })
      .catch(() => {
        setError('Unable to load complaints. Please try again later.')
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    currentUrlSearchRef.current = urlSearch

    if (pendingLocalSearchRef.current === urlSearch) {
      pendingLocalSearchRef.current = null
      return
    }

    pendingLocalSearchRef.current = null
    setSearchTerm((currentSearchTerm) =>
      currentSearchTerm.trim() === urlSearch ? currentSearchTerm : urlSearch,
    )
  }, [urlSearch])

  useEffect(() => {
    if (searchTerm !== debouncedSearchTerm) {
      return
    }

    if (debouncedSearchTerm === lastProcessedDebouncedSearchRef.current) {
      return
    }

    lastProcessedDebouncedSearchRef.current = debouncedSearchTerm
    let nextSearch = debouncedSearchTerm.trim()

    if (nextSearch === currentUrlSearchRef.current) {
      return
    }

    pendingLocalSearchRef.current = nextSearch
    setSearchParams(
      (currentSearchParams) => {
        let currentFilters = getFiltersFromSearchParams(currentSearchParams)
        return createSearchParamsWithFilters(currentSearchParams, {
          ...currentFilters,
          search: nextSearch,
        })
      },
      { replace: true },
    )
  }, [debouncedSearchTerm, searchTerm, setSearchParams])

  useEffect(() => {
    if (canonicalSearchQuery === searchParamsSnapshot) {
      return
    }

    setSearchParams(
      (currentSearchParams) => {
        let currentFilters = getFiltersFromSearchParams(currentSearchParams)
        return createSearchParamsWithFilters(
          currentSearchParams,
          currentFilters,
        )
      },
      { replace: true },
    )
  }, [canonicalSearchQuery, searchParamsSnapshot, setSearchParams])

  let handleSearchChange = (event) => {
    setSearchTerm(event.target.value)
  }

  let handleCategoryToggle = (category, isChecked) => {
    setSearchParams((currentSearchParams) => {
      let currentFilters = getFiltersFromSearchParams(currentSearchParams)
      let nextCategories

      if (isChecked) {
        nextCategories = currentFilters.categories.includes(category)
          ? currentFilters.categories
          : [...currentFilters.categories, category]
      } else {
        nextCategories = currentFilters.categories.filter(
          (selectedCategory) => selectedCategory !== category,
        )
      }

      return createSearchParamsWithFilters(currentSearchParams, {
        ...currentFilters,
        categories: nextCategories,
      })
    })
  }

  let handleStatusChange = (event) => {
    let nextStatusFilter = event.target.value
    setSearchParams((currentSearchParams) => {
      let currentFilters = getFiltersFromSearchParams(currentSearchParams)
      return createSearchParamsWithFilters(currentSearchParams, {
        ...currentFilters,
        statusFilter: nextStatusFilter,
      })
    })
  }

  let handlePriorityChange = (event) => {
    let nextPriorityFilter = event.target.value
    setSearchParams((currentSearchParams) => {
      let currentFilters = getFiltersFromSearchParams(currentSearchParams)
      return createSearchParamsWithFilters(currentSearchParams, {
        ...currentFilters,
        priorityFilter: nextPriorityFilter,
      })
    })
  }

  let handleClearCategories = () => {
    setSearchParams((currentSearchParams) => {
      let nextSearchParams = new URLSearchParams(currentSearchParams)
      nextSearchParams.delete('category')
      return nextSearchParams
    })
  }

  let handleClearFilters = () => {
    lastProcessedDebouncedSearchRef.current = ''
    pendingLocalSearchRef.current = null
    setSearchTerm('')
    setSearchParams((currentSearchParams) => {
      let nextSearchParams = new URLSearchParams(currentSearchParams)
      FILTER_PARAM_NAMES.forEach((paramName) => {
        nextSearchParams.delete(paramName)
      })
      return nextSearchParams
    })
  }

  let citizenComplaints = useMemo(
    () =>
      complaints.filter(
        (complaint) =>
          user &&
          complaint.userId != null &&
          String(complaint.userId) === String(user.id),
      ),
    [complaints, user],
  )

  let filteredComplaints = useMemo(() => {
    let normalizedSearch = urlSearch.toLowerCase()
    let categoryFilters =
      categoriesKey === '' ? [] : categoriesKey.split(',')

    return citizenComplaints.filter((complaint) => {
      let matchesTitle =
        normalizedSearch === '' ||
        String(complaint.title || '').toLowerCase().includes(normalizedSearch)

      let matchesCategory =
        categoryFilters.length === 0 ||
        categoryFilters.some(
          (selectedCategory) =>
            String(complaint.category || '').trim().toLowerCase() ===
            selectedCategory.toLowerCase(),
        )

      let matchesStatus =
        statusFilter === 'All Statuses' ||
        normalizeStatus(complaint.status) === normalizeStatus(statusFilter)

      let matchesPriority =
        priorityFilter === 'All Priorities' ||
        String(complaint.priority || '').trim().toLowerCase() ===
          priorityFilter.toLowerCase()

      return matchesTitle && matchesCategory && matchesStatus && matchesPriority
    })
  }, [
    citizenComplaints,
    urlSearch,
    categoriesKey,
    statusFilter,
    priorityFilter,
  ])

  let sortedComplaints = useMemo(() => {
    return filteredComplaints.slice().sort((firstComplaint, secondComplaint) => {
      if (sortOrder === 'most-popular' || sortOrder === 'least-popular') {
        let firstVotes = normalizeVoteCount(firstComplaint.votes)
        let secondVotes = normalizeVoteCount(secondComplaint.votes)

        if (firstVotes !== secondVotes) {
          if (sortOrder === 'least-popular') {
            return firstVotes - secondVotes
          }

          return secondVotes - firstVotes
        }

        return compareComplaintsByNewestDate(firstComplaint, secondComplaint)
      }

      let firstTimestamp = getComplaintTimestamp(firstComplaint)
      let secondTimestamp = getComplaintTimestamp(secondComplaint)

      if (firstTimestamp == null && secondTimestamp == null) {
        return compareComplaintIds(firstComplaint, secondComplaint)
      }

      if (firstTimestamp == null) {
        return 1
      }

      if (secondTimestamp == null) {
        return -1
      }

      if (firstTimestamp === secondTimestamp) {
        return compareComplaintIds(firstComplaint, secondComplaint)
      }

      if (sortOrder === 'oldest') {
        return firstTimestamp - secondTimestamp
      }

      return secondTimestamp - firstTimestamp
    })
  }, [filteredComplaints, sortOrder])

  let activePageSize = viewMode === 'grid' ? GRID_PAGE_SIZE : LIST_PAGE_SIZE

  let {
    currentPage,
    totalPages,
    totalItems,
    paginatedItems,
    firstVisibleItem,
    lastVisibleItem,
    canGoPrevious,
    canGoNext,
    goToNextPage,
    goToPreviousPage,
  } = usePagination(sortedComplaints, activePageSize)

  return (
    <section className="complaint-list-page">
      <header className="complaint-list-header">
        <h1>My Complaints</h1>
        <p className="complaint-list-subtitle">
          View the complaints you have submitted.
        </p>
      </header>

      {loading && (
        <p className="complaint-list-status" role="status">
          Loading complaints...
        </p>
      )}

      {!loading && error && (
        <p className="complaint-list-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && citizenComplaints.length === 0 && (
        <Card className="complaint-list-empty">
          <p className="complaint-empty-message" role="status">
            You have not submitted any complaints yet.
          </p>
        </Card>
      )}

      {!loading && !error && citizenComplaints.length > 0 && (
        <div className="complaint-filters">
          <div className="filter-item">
            <Input
              label="Search by Title"
              type="search"
              name="complaintSearch"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search complaints by title"
            />
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="statusFilter">
              Status
            </label>
            <select
              id="statusFilter"
              className="filter-field"
              value={statusFilter}
              onChange={handleStatusChange}
            >
              <option value="All Statuses">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="priorityFilter">
              Priority
            </label>
            <select
              id="priorityFilter"
              className="filter-field"
              value={priorityFilter}
              onChange={handlePriorityChange}
            >
              <option value="All Priorities">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="dateSort">
              Sort By
            </label>
            <select
              id="dateSort"
              className="filter-field"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="most-popular">Most Popular</option>
              <option value="least-popular">Least Popular</option>
            </select>
          </div>

          <div className="filter-actions">
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          </div>

          <fieldset className="filter-group filter-group--categories">
            <legend className="filter-label">Category</legend>
            <div className="category-filter-options">
              {CATEGORY_OPTIONS.map((category) => {
                let categoryId = `categoryFilter-${category.toLowerCase()}`

                return (
                  <label
                    className="category-filter-option"
                    htmlFor={categoryId}
                    key={category}
                  >
                    <input
                      id={categoryId}
                      type="checkbox"
                      name="categoryFilter"
                      value={category}
                      checked={selectedCategories.includes(category)}
                      onChange={(event) =>
                        handleCategoryToggle(category, event.target.checked)
                      }
                    />
                    <span>{category}</span>
                  </label>
                )
              })}
            </div>
            <div className="category-filter-actions">
              <Button
                variant="secondary"
                onClick={handleClearCategories}
                disabled={selectedCategories.length === 0}
              >
                Clear Categories
              </Button>
            </div>
          </fieldset>
        </div>
      )}

      {!loading && !error && citizenComplaints.length > 0 && (
        <div
          className="complaint-view-toggle"
          role="group"
          aria-label="Complaint view"
        >
          <button
            type="button"
            className={
              viewMode === 'list'
                ? 'complaint-view-toggle-button complaint-view-toggle-button--active'
                : 'complaint-view-toggle-button'
            }
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
          >
            List View
          </button>
          <button
            type="button"
            className={
              viewMode === 'grid'
                ? 'complaint-view-toggle-button complaint-view-toggle-button--active'
                : 'complaint-view-toggle-button'
            }
            aria-pressed={viewMode === 'grid'}
            onClick={() => setViewMode('grid')}
          >
            Grid View
          </button>
        </div>
      )}

      {!loading && !error && citizenComplaints.length > 0 && filteredComplaints.length === 0 && (
        <Card className="complaint-list-empty">
          <p className="complaint-empty-message" role="status">
            No complaints match your search or filters.
          </p>
        </Card>
      )}

      {!loading && !error && sortedComplaints.length > 0 && (
        <>
          <div
            className={
              viewMode === 'grid'
                ? 'complaint-list complaint-list--grid'
                : 'complaint-list complaint-list--list'
            }
          >
            {paginatedItems.map((complaint) => (
              <Card
                key={complaint.id}
                title={complaint.title}
                className="complaint-card"
              >
                <div className="complaint-meta">
                  <p className="complaint-meta-item">
                    Category: <strong>{complaint.category}</strong>
                  </p>
                  <p className="complaint-meta-item">
                    Priority: <strong>{complaint.priority}</strong>
                  </p>
                  <p className="complaint-meta-item">
                    Status: <strong>{complaint.status}</strong>
                  </p>
                </div>
                <p className="complaint-description">{complaint.description}</p>
                <Link
                  to={`/complaints/${complaint.id}`}
                  className="complaint-view-link"
                >
                  View Details
                </Link>
              </Card>
            ))}
          </div>

          <nav
            className="complaint-pagination"
            aria-label="Complaint pagination"
          >
            <div className="complaint-pagination-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={goToPreviousPage}
                disabled={!canGoPrevious}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={goToNextPage}
                disabled={!canGoNext}
              >
                Next
              </Button>
            </div>

            <p
              className="complaint-pagination-summary"
              role="status"
              aria-live="polite"
            >
              <span className="complaint-pagination-range">
                Showing {firstVisibleItem}–{lastVisibleItem} of {totalItems}{' '}
                complaints
              </span>
              <span className="complaint-pagination-page">
                Page {currentPage} of {totalPages}
              </span>
            </p>
          </nav>
        </>
      )}
    </section>
  )
}

export default ComplaintList
