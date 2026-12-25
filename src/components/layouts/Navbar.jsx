import { Link } from 'react-router-dom'
import '../../css/Navbar.css'

function Navbar() {
  let navLinks = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Complaints', path: '/complaints' },
    { label: 'Notifications', path: '/notifications' },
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
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default Navbar
