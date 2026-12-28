import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import '../../css/Modal.css'

let FOCUSABLE_ELEMENTS_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ')

function isElementHidden(element) {
  let currentElement = element

  while (currentElement != null) {
    if (
      currentElement.hidden === true ||
      currentElement.getAttribute('hidden') != null ||
      currentElement.getAttribute('aria-hidden') === 'true'
    ) {
      return true
    }

    if (
      typeof window !== 'undefined' &&
      typeof window.getComputedStyle === 'function'
    ) {
      let computedStyle = window.getComputedStyle(currentElement)

      if (
        computedStyle.display === 'none' ||
        computedStyle.visibility === 'hidden' ||
        computedStyle.visibility === 'collapse'
      ) {
        return true
      }
    }

    currentElement = currentElement.parentElement
  }

  return false
}

function isElementFocusable(element) {
  if (
    element == null ||
    typeof element.focus !== 'function' ||
    element.disabled === true ||
    element.getAttribute('disabled') != null ||
    element.tabIndex < 0 ||
    isElementHidden(element)
  ) {
    return false
  }

  return true
}

function getFocusableElements(container) {
  if (container == null || typeof container.querySelectorAll !== 'function') {
    return []
  }

  return Array.from(
    container.querySelectorAll(FOCUSABLE_ELEMENTS_SELECTOR),
  ).filter(isElementFocusable)
}

function Modal({ isOpen = false, title, children, onClose }) {
  let dialogRef = useRef(null)
  let previouslyFocusedElementRef = useRef(null)
  let generatedTitleId = useId()
  let titleId = `modal-title-${generatedTitleId}`
  let hasTitle = title != null && String(title).trim() !== ''

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') {
      return
    }

    let previouslyFocusedElement = document.activeElement
    previouslyFocusedElementRef.current =
      previouslyFocusedElement != null &&
      typeof previouslyFocusedElement.focus === 'function'
        ? previouslyFocusedElement
        : null

    let dialogElement = dialogRef.current

    if (dialogElement != null) {
      let focusableElements = getFocusableElements(dialogElement)

      if (focusableElements.length > 0) {
        focusableElements[0].focus()
      } else {
        dialogElement.focus()
      }
    }

    return () => {
      let elementToRestore = previouslyFocusedElementRef.current
      previouslyFocusedElementRef.current = null

      if (
        elementToRestore != null &&
        elementToRestore.isConnected &&
        typeof elementToRestore.focus === 'function'
      ) {
        elementToRestore.focus()
      }
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') {
      return
    }

    let handleKeyDown = (event) => {
      let dialogElement = dialogRef.current

      if (dialogElement == null) {
        return
      }

      if (event.key === 'Escape') {
        if (event.defaultPrevented || typeof onClose !== 'function') {
          return
        }

        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab') {
        return
      }

      let focusableElements = getFocusableElements(dialogElement)

      if (focusableElements.length === 0) {
        event.preventDefault()
        dialogElement.focus()
        return
      }

      let firstFocusableElement = focusableElements[0]
      let lastFocusableElement =
        focusableElements[focusableElements.length - 1]
      let activeIndex = focusableElements.indexOf(document.activeElement)

      if (activeIndex === -1) {
        event.preventDefault()

        if (event.shiftKey) {
          lastFocusableElement.focus()
        } else {
          firstFocusableElement.focus()
        }

        return
      }

      if (event.shiftKey) {
        if (activeIndex === 0) {
          event.preventDefault()
          lastFocusableElement.focus()
        }

        return
      }

      if (activeIndex === focusableElements.length - 1) {
        event.preventDefault()
        firstFocusableElement.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen || typeof document === 'undefined') {
    return null
  }

  let handleClose = () => {
    if (typeof onClose === 'function') {
      onClose()
    }
  }

  let handleOverlayClick = () => {
    handleClose()
  }

  let handleContentClick = (event) => {
    event.stopPropagation()
  }

  return createPortal(
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div
        ref={dialogRef}
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby={hasTitle ? titleId : undefined}
        aria-label={hasTitle ? undefined : 'Modal dialog'}
        tabIndex={-1}
        onClick={handleContentClick}
      >
        <div className="modal-header">
          {hasTitle && (
            <h2 id={titleId} className="modal-title">
              {title}
            </h2>
          )}
          <button
            type="button"
            className="modal-close"
            onClick={handleClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export default Modal
