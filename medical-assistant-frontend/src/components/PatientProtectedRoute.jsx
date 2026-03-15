import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { isPatientLoggedIn } from '../api/auth'

export default function PatientProtectedRoute() {
  const location = useLocation()
  if (!isPatientLoggedIn()) {
    return <Navigate to="/patient/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

