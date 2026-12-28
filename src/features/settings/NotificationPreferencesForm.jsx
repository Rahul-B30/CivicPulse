import { useContext, useState } from 'react'
import { NotificationContext } from '../../context/NotificationContext.jsx'
import { NOTIFICATION_TYPES } from '../../services/notificationPreferences.js'
import Button from '../../components/common/Button'
import '../../css/NotificationPreferences.css'

let NOTIFICATION_TYPE_DETAILS = {
  submitted: {
    label: 'New complaint submissions',
    description: 'Get notified when a citizen submits a new complaint.',
  },
  assigned: {
    label: 'Complaint assignments',
    description: 'Get notified when a complaint is assigned to an officer.',
  },
  'status updated': {
    label: 'Status updates',
    description: 'Get notified when a complaint status changes.',
  },
  resolved: {
    label: 'Resolved complaints',
    description: 'Get notified when a complaint is marked as resolved.',
  },
  comment: {
    label: 'Comments',
    description:
      'Get notified about comments on complaints. Comment notifications are supported but not currently generated.',
  },
}

function getPreferenceOptionId(type) {
  return `notification-preference-${String(type).trim().replace(/\s+/g, '-')}`
}

function NotificationPreferencesForm() {
  let { preferences, updatePreferences } = useContext(NotificationContext)
  let [draftState, setDraftState] = useState({
    sourcePreferences: preferences,
    values: preferences,
  })
  let [errorMessage, setErrorMessage] = useState('')
  let [successMessage, setSuccessMessage] = useState('')
  let [isSaving, setIsSaving] = useState(false)
  let draftPreferences =
    draftState.sourcePreferences === preferences
      ? draftState.values
      : preferences

  let handlePreferenceToggle = (type, isChecked) => {
    setDraftState({
      sourcePreferences: preferences,
      values: {
        ...draftPreferences,
        [type]: isChecked,
      },
    })
    setErrorMessage('')
    setSuccessMessage('')
  }

  let handleSubmit = (event) => {
    event.preventDefault()

    if (isSaving) {
      return
    }

    setErrorMessage('')
    setSuccessMessage('')
    setIsSaving(true)

    try {
      let result = updatePreferences(draftPreferences)

      if (!result.success) {
        setErrorMessage(result.error)
        return
      }

      setDraftState({
        sourcePreferences: result.preferences,
        values: result.preferences,
      })
      setSuccessMessage('Notification preferences saved.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="notification-preferences-form" onSubmit={handleSubmit}>
      <fieldset className="notification-preferences-fieldset">
        <legend className="notification-preferences-legend">
          Choose which notifications you want to receive.
        </legend>

        <div className="notification-preferences-options">
          {NOTIFICATION_TYPES.map((type) => {
            let details = NOTIFICATION_TYPE_DETAILS[type] || {
              label: String(type).trim(),
              description: 'Get notified about this notification type.',
            }
            let inputId = getPreferenceOptionId(type)

            return (
              <label
                className="notification-preferences-option"
                htmlFor={inputId}
                key={type}
              >
                <input
                  id={inputId}
                  type="checkbox"
                  name={inputId}
                  checked={draftPreferences?.[type] !== false}
                  onChange={(event) =>
                    handlePreferenceToggle(type, event.target.checked)
                  }
                />
                <span className="notification-preferences-option-text">
                  <span className="notification-preferences-option-label">
                    {details.label}
                  </span>
                  <span className="notification-preferences-option-description">
                    {details.description}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      {errorMessage && (
        <p className="notification-preferences-error" role="alert">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="notification-preferences-success" role="status">
          {successMessage}
        </p>
      )}

      <Button type="submit" disabled={isSaving}>
        {isSaving ? 'Saving...' : 'Save Preferences'}
      </Button>
    </form>
  )
}

export default NotificationPreferencesForm
