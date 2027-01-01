import { useContext, useState } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import Button from '../../components/common/Button'
import { AuthContext } from '../../context/AuthContext.jsx'
import ProfileForm from './ProfileForm'
import '../../css/Profile.css'

function Profile() {
  let { user, logout } = useContext(AuthContext)
  let [editingUser, setEditingUser] = useState(null)
  let [successMessage, setSuccessMessage] = useState('')
  let isEditing = editingUser !== null && editingUser === user

  let profileName = user?.name || 'Not provided'
  let profileEmail = user?.email || 'Not provided'

  let handleEditClick = () => {
    setSuccessMessage('')
    setEditingUser(user)
  }

  let handleCancelEdit = () => {
    setEditingUser(null)
  }

  let handleUpdateStart = () => {
    setSuccessMessage('')
  }

  let handleProfileUpdated = () => {
    setEditingUser(null)
    setSuccessMessage('Profile updated successfully.')
  }

  let handleLogoutClick = () => {
    logout()
  }

  return (
    <DashboardLayout>
      <section className="profile-page">
        <header className="profile-header">
          <h1>Profile</h1>
          <p className="profile-subtitle">
            View and manage your CivicPulse account details.
          </p>
        </header>

        {!isEditing && successMessage && (
          <p className="profile-success" role="status">
            {successMessage}
          </p>
        )}

        <section className="profile-section">
          <h2 className="profile-section-title">Account Details</h2>

          {isEditing ? (
            <ProfileForm
              key={user?.id || user?.email || 'profile'}
              onCancel={handleCancelEdit}
              onUpdateStart={handleUpdateStart}
              onProfileUpdated={handleProfileUpdated}
            />
          ) : (
            <>
              <dl className="profile-details-list">
                <div className="profile-detail">
                  <dt className="profile-detail-label">Name</dt>
                  <dd className="profile-detail-value">{profileName}</dd>
                </div>

                <div className="profile-detail">
                  <dt className="profile-detail-label">Email Address</dt>
                  <dd className="profile-detail-value">{profileEmail}</dd>
                </div>
              </dl>

              <div className="profile-actions">
                <Button onClick={handleEditClick}>Edit Profile</Button>
              </div>
            </>
          )}
        </section>

        {!isEditing && (
          <div className="profile-logout-actions">
            <Button variant="danger" onClick={handleLogoutClick}>
              Logout
            </Button>
          </div>
        )}
      </section>
    </DashboardLayout>
  )
}

export default Profile
