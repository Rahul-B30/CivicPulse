import { useContext } from 'react'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import { ThemeContext } from '../../context/ThemeContext.jsx'
import NotificationPreferencesForm from './NotificationPreferencesForm'
import '../../css/Settings.css'

let THEME_OPTIONS = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
]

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
          <fieldset className="settings-theme-control">
            <legend className="settings-theme-label">Theme</legend>
            <div className="settings-theme-options">
              {THEME_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="settings-theme-option"
                  htmlFor={`theme-${option.value}`}
                >
                  <input
                    id={`theme-${option.value}`}
                    type="radio"
                    name="theme"
                    value={option.value}
                    checked={theme === option.value}
                    onChange={handleThemeChange}
                  />
                  <span className="settings-theme-option-label">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="settings-section">
          <h2 className="settings-section-title">Notification Preferences</h2>
          <NotificationPreferencesForm />
        </section>
      </section>
    </DashboardLayout>
  )
}

export default Settings
