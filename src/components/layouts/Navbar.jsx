import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { NotificationContext } from '../../context/NotificationContext.jsx'
import NotificationBadge from '../../features/notifications/NotificationBadge.jsx'
import '../../css/Navbar.css'

function Navbar() {
  let { unreadCount } = useContext(NotificationContext)
  let navLinks = [
    { label: 'Notifications', path: '/notifications' },
    { label: 'Settings', path: '/settings' },
    { label: 'Profile', path: '/profile' },
  ]

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        CivicPulse
      </Link>

      <ul className="navbar-links">
        {navLinks.map((link) => (
          <li key={link.path} className="navbar-item">
            <Link to={link.path} className="navbar-link">
              {link.label}
              {link.path === '/notifications' && (
                <NotificationBadge unreadCount={unreadCount} />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default Navbar
