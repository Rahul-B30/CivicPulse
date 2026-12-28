import { useContext, useState } from 'react'
import { AuthContext } from '../../context/AuthContext.jsx'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import '../../css/ProfileForm.css'

function ProfileForm() {
  let { user, updateProfile } = useContext(AuthContext)
  let [name, setName] = useState(user?.name || '')
  let [email, setEmail] = useState(user?.email || '')
  let [errorMessage, setErrorMessage] = useState('')
  let [successMessage, setSuccessMessage] = useState('')
  let [isSaving, setIsSaving] = useState(false)

  let handleSubmit = (event) => {
    event.preventDefault()

    if (isSaving) {
      return
    }

    let trimmedName = name.trim()
    let normalizedEmail = email.trim().toLowerCase()

    setErrorMessage('')
    setSuccessMessage('')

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
      setSuccessMessage('Profile updated successfully.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <Input
        label="Full Name"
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

      <div className="profile-form-role">
        <span className="profile-form-role-label">Role</span>
        <span className="profile-form-role-value">{user?.role || 'Unknown'}</span>
      </div>

      {errorMessage && (
        <p className="profile-form-error" role="alert">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="profile-form-success" role="status">
          {successMessage}
        </p>
      )}

      <Button type="submit" disabled={isSaving}>
        {isSaving ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  )
}

export default ProfileForm
