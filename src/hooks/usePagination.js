import { useState } from 'react'

function usePagination(items, pageSize = 5) {
  let normalizedPageSize = Number(pageSize)

  if (!Number.isFinite(normalizedPageSize) || normalizedPageSize < 1) {
    normalizedPageSize = 5
  } else {
    normalizedPageSize = Math.floor(normalizedPageSize)
  }

  let [pageState, setPageState] = useState({
    items: items,
    pageSize: normalizedPageSize,
    page: 1,
  })
  let safeItems = Array.isArray(items) ? items : []
  let hasSameInputs =
    pageState.items === items && pageState.pageSize === normalizedPageSize

  if (!hasSameInputs) {
    setPageState({
      items: items,
      pageSize: normalizedPageSize,
      page: 1,
    })
  }

  let totalItems = safeItems.length
  let totalPages = Math.max(1, Math.ceil(totalItems / normalizedPageSize))
  let pageForCurrentInputs = hasSameInputs ? pageState.page : 1
  let currentPage = Math.min(Math.max(pageForCurrentInputs, 1), totalPages)
  let startIndex = (currentPage - 1) * normalizedPageSize
  let endIndex = Math.min(startIndex + normalizedPageSize, totalItems)
  let firstVisibleItem = totalItems === 0 ? 0 : startIndex + 1
  let lastVisibleItem = endIndex
  let paginatedItems = safeItems.slice(startIndex, endIndex)

  let updatePage = (getNextPage) => {
    setPageState((previousState) => {
      let sameInputs =
        previousState.items === items &&
        previousState.pageSize === normalizedPageSize
      let previousPage = sameInputs ? previousState.page : 1
      let safePreviousPage = Math.min(
        Math.max(previousPage, 1),
        totalPages,
      )
      let nextPage = getNextPage(safePreviousPage)

      return {
        items: items,
        pageSize: normalizedPageSize,
        page: Math.min(Math.max(nextPage, 1), totalPages),
      }
    })
  }

  let goToPreviousPage = () => {
    updatePage((previousPage) => previousPage - 1)
  }

  let goToNextPage = () => {
    updatePage((previousPage) => previousPage + 1)
  }

  return {
    currentPage,
    pageSize: normalizedPageSize,
    totalPages,
    totalItems,
    paginatedItems,
    firstVisibleItem,
    lastVisibleItem,
    canGoPrevious: currentPage > 1,
    canGoNext: currentPage < totalPages,
    goToNextPage,
    goToPreviousPage,
  }
}

export { usePagination }
export default usePagination
