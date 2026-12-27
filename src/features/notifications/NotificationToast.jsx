import '../../css/NotificationToast.css'

function NotificationToast({ message, type = 'info', onClose }) {
  let normalizedMessage = message == null ? '' : String(message).trim()

  if (normalizedMessage === '') {
    return null
  }

  let normalizedType = String(type || '').trim().toLowerCase()
  let supportedTypes = ['success', 'error', 'info']
  let toastType = supportedTypes.includes(normalizedType)
    ? normalizedType
    : 'info'
  let toastRole = toastType === 'error' ? 'alert' : 'status'
  let ariaLive = toastType === 'error' ? 'assertive' : 'polite'

  let handleCloseClick = () => {
    if (typeof onClose === 'function') {
      onClose()
    }
  }

  return (
    <div
      className={`notification-toast notification-toast--${toastType}`}
      role={toastRole}
      aria-live={ariaLive}
      aria-atomic="true"
    >
      <p className="notification-toast-message">{normalizedMessage}</p>
      <button
        type="button"
        className="notification-toast-close"
        onClick={handleCloseClick}
        aria-label="Close notification"
      >
        &times;
      </button>
    </div>
  )
}

export default NotificationToast
