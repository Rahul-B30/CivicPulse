import '../../css/Modal.css'

function Modal({ isOpen = false, title, children, onClose }) {
  if (!isOpen) {
    return null
  }

  let handleOverlayClick = () => {
    if (onClose) {
      onClose()
    }
  }

  let handleContentClick = (event) => {
    event.stopPropagation()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content" onClick={handleContentClick}>
        <div className="modal-header">
          {title && <h2 className="modal-title">{title}</h2>}
          <button
            type="button"
            className="modal-close"
            onClick={() => onClose && onClose()}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

export default Modal
