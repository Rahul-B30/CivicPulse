import { useContext } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import { ThemeContext } from '../../context/ThemeContext.jsx'
import ProfileForm from './ProfileForm'
import NotificationPreferencesForm from './NotificationPreferencesForm'
import '../../css/Settings.css'

function Settings() {
  let { theme, changeTheme } = useContext(ThemeContext)

  let handleThemeChange = (event) => {
    changeTheme(event.target.value)
  }

  return (
    <DashboardLayout>
      <section className="settings-page">
        <header className="settings-header">
          <h1>Settings</h1>
          <p className="settings-subtitle">
            Manage your CivicPulse preferences.
          </p>
        </header>

        <section className="settings-section">
          <h2 className="settings-section-title">Appearance</h2>
          <div className="settings-theme-control">
            <label className="settings-theme-label" htmlFor="themeSelect">
              Theme
            </label>
            <select
              id="themeSelect"
              className="settings-theme-select"
              value={theme}
              onChange={handleThemeChange}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
            <p className="settings-theme-current">
              Current theme: {theme === 'dark' ? 'Dark' : 'Light'}
            </p>
          </div>
        </section>

        <section className="settings-section">
          <h2 className="settings-section-title">Profile</h2>
          <ProfileForm />
        </section>

        <section className="settings-section">
          <h2 className="settings-section-title">Notification Preferences</h2>
          <NotificationPreferencesForm />
        </section>

        <section className="settings-section">
          <h2 className="settings-section-title">Accessibility</h2>
          <p className="settings-section-placeholder">
            Accessibility settings will be available soon.
          </p>
        </section>
      </section>
    </DashboardLayout>
  )
}

export default Settings
