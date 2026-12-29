import { useRef, useState } from 'react'
import Button from '../../components/common/Button.jsx'
import '../../css/ShareComplaint.css'

function ShareComplaint({ complaintId }) {
  let normalizedComplaintId =
    complaintId === null || complaintId === undefined
      ? ''
      : String(complaintId).trim()
  let complaintUrl =
    normalizedComplaintId === ''
      ? ''
      : `${window.location.origin}/complaints/${encodeURIComponent(
          normalizedComplaintId,
        )}`
  let [copying, setCopying] = useState(false)
  let [successMessage, setSuccessMessage] = useState('')
  let [errorMessage, setErrorMessage] = useState('')
  let requestPendingRef = useRef(false)

  let handleShare = () => {
    if (requestPendingRef.current || copying) {
      return
    }

    setSuccessMessage('')
    setErrorMessage('')

    if (complaintUrl === '') {
      setErrorMessage('Unable to create a share link for this complaint.')
      return
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== 'function'
    ) {
      setErrorMessage(
        `Copying is not supported in this browser. Copy this URL manually: ${complaintUrl}`,
      )
      return
    }

    requestPendingRef.current = true
    setCopying(true)

    navigator.clipboard
      .writeText(complaintUrl)
      .then(() => {
        requestPendingRef.current = false
        setCopying(false)
        setSuccessMessage('Complaint link copied to clipboard.')
      })
      .catch(() => {
        requestPendingRef.current = false
        setCopying(false)
        setErrorMessage(
          `Unable to copy the complaint link. Copy this URL manually: ${complaintUrl}`,
        )
      })
  }

  return (
    <div className="share-complaint">
      <div className="share-complaint-actions">
        <Button
          variant="secondary"
          onClick={handleShare}
          disabled={copying || complaintUrl === ''}
        >
          {copying ? 'Copying...' : 'Share Complaint'}
        </Button>
      </div>

      {successMessage && (
        <p className="share-complaint-success" role="status">
          {successMessage}
        </p>
      )}

      {errorMessage && (
        <p className="share-complaint-error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
}

export default ShareComplaint
