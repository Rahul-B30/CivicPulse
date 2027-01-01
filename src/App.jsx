import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { NotificationProvider } from './context/NotificationContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import DashboardLayout from './components/layouts/DashboardLayout.jsx'
import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'
import Dashboard from './pages/citizen/Dashboard.jsx'
import ComplaintForm from './pages/citizen/ComplaintForm.jsx'
import ComplaintList from './pages/citizen/ComplaintList.jsx'
import ComplaintDetails from './pages/citizen/ComplaintDetails.jsx'
import ComplaintMap from './pages/citizen/ComplaintMap.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminComplaints from './pages/admin/AdminComplaints.jsx'
import AdminAnalytics from './pages/admin/AdminAnalytics.jsx'
import OfficerDashboard from './pages/officer/OfficerDashboard.jsx'
import OfficerComplaints from './pages/officer/OfficerComplaints.jsx'
import OfficerUpdateStatus from './pages/officer/OfficerUpdateStatus.jsx'
import Profile from './pages/profile/Profile.jsx'
import Notifications from './features/notifications/Notifications.jsx'
import Settings from './features/settings/Settings.jsx'
import './App.css'

function CitizenComplaintMap() {
  return (
    <DashboardLayout>
      <ComplaintMap />
    </DashboardLayout>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <NotificationProvider>
            <div className="app">
              <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
                  <Route path="/dashboard" element={<DashboardLayout><Dashboard /></DashboardLayout>} />
                  <Route path="/complaints/new" element={<ComplaintForm />} />
                  <Route path="/complaints" element={<ComplaintList />} />
                  <Route path="/complaints/map" element={<CitizenComplaintMap />} />
                  <Route path="/complaints/:id" element={<ComplaintDetails />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/complaints" element={<AdminComplaints />} />
                  <Route path="/admin/analytics" element={<AdminAnalytics />} />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={['officer']} />}>
                  <Route path="/officer" element={<OfficerDashboard />} />
                  <Route
                    path="/officer/complaints"
                    element={<OfficerComplaints />}
                  />
                  <Route
                    path="/officer/update-status"
                    element={<OfficerUpdateStatus />}
                  />
                </Route>

                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={['citizen', 'admin', 'officer']}
                    />
                  }
                >
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/settings" element={<Settings />} />
                </Route>
              </Routes>
            </div>
          </NotificationProvider>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
