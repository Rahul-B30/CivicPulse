import { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext.jsx'
import '../../css/Sidebar.css'

function Sidebar() {
  let { user, logout } = useContext(AuthContext)

  let citizenLinks = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'My Complaints', path: '/complaints' },
    { label: 'Complaint Map', path: '/complaints/map' },
    { label: 'Report an Issue', path: '/complaints/new' },
    { label: 'Notifications', path: '/notifications' },
    { label: 'Settings', path: '/settings' },
  ]

  let adminLinks = [
    { label: 'Dashboard', path: '/admin' },
    { label: 'Complaint Management', path: '/admin/complaints' },
    { label: 'Manage Users', path: '/admin/users' },
    { label: 'Analytics', path: '/admin/analytics' },
    { label: 'Settings', path: '/settings' },
  ]

  let officerLinks = [
    { label: 'Dashboard', path: '/officer' },
    { label: 'Assigned Complaints', path: '/officer/complaints' },
    { label: 'Update Complaint Status', path: '/officer/update-status' },
    { label: 'Notifications', path: '/notifications' },
    { label: 'Settings', path: '/settings' },
  ]

  let navLinksByRole = {
    citizen: citizenLinks,
    admin: adminLinks,
    officer: officerLinks,
  }

  let navItems = navLinksByRole[user?.role] || citizenLinks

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
              <NavLink to={item.path}end className={getLinkClass}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <button className="sidebar-logout" onClick={logout}>Logout</button>
    </aside>
  )
}

export default Sidebar
