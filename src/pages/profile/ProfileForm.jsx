import { useContext, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import '../../css/ProfileForm.css'

function ProfileForm({ onCancel, onUpdateStart, onProfileUpdated }) {
  let { user, updateProfile } = useContext(AuthContext)
  let [name, setName] = useState(user?.name || '')
  let [email, setEmail] = useState(user?.email || '')
  let [errorMessage, setErrorMessage] = useState('')
  let [isSaving, setIsSaving] = useState(false)

  let handleCancelClick = () => {
    if (typeof onCancel === 'function') {
      onCancel()
    }
  }

  let handleSubmit = (event) => {
    event.preventDefault()

    if (isSaving) {
      return
    }

    let trimmedName = name.trim()
    let normalizedEmail = email.trim().toLowerCase()

    setErrorMessage('')

    if (typeof onUpdateStart === 'function') {
      onUpdateStart()
    }

    if (!trimmedName || !normalizedEmail) {
      setErrorMessage('Name and email are required.')
      return
    }

    setIsSaving(true)

    try {
      let result = updateProfile(trimmedName, normalizedEmail)

      if (!result.success) {
        setErrorMessage(result.error)
        return
      }

      setName(result.user.name)
      setEmail(result.user.email)

      if (typeof onProfileUpdated === 'function') {
        onProfileUpdated(result.user)
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <Input
        label="Name"
        type="text"
        name="profileName"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Enter your full name"
        required
      />

      <Input
        label="Email Address"
        type="email"
        name="profileEmail"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter your email address"
        required
      />

      {errorMessage && (
        <p className="profile-form-error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="profile-form-actions">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={handleCancelClick}
            disabled={isSaving}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}

export default ProfileForm
