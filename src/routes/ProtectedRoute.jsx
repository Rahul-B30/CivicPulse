import { useContext } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

function ProtectedRoute({ allowedRoles }) {
  let { user, isAuthenticated } = useContext(AuthContext)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    let roleRoutes = {
      citizen: '/dashboard',
      admin: '/admin',
      officer: '/officer',
    }

    let dashboardPath = roleRoutes[user?.role] || '/dashboard'
    return <Navigate to={dashboardPath} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
