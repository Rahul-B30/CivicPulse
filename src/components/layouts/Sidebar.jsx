import { NavLink } from 'react-router-dom'
import '../../css/Sidebar.css'

function Sidebar() {
  let navItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'My Complaints', path: '/complaints' },
    { label: 'Report an Issue', path: '/report' },
    { label: 'Notifications', path: '/notifications' },
    { label: 'Settings', path: '/settings' },
  ]

  let getLinkClass = ({ isActive }) => {
    return isActive ? 'sidebar-link active' : 'sidebar-link'
  }

  return (
    <aside className="sidebar">
      <h2 className="sidebar-title">CivicPulse</h2>

      <nav className="sidebar-nav">
        <ul className="sidebar-list">
          {navItems.map((item) => (
            <li key={item.path} className="sidebar-item">
              <NavLink to={item.path} className={getLinkClass}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar
