import { useContext } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

function ProtectedRoute({ allowedRoles }) {
  let { user, isAuthenticated } = useContext(AuthContext)
  let location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
        }}
      />
    )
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
