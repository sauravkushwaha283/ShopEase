
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute() {
  const { user, loading } = useAuth()

  // Wait until Supabase checks the session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-medium text-gray-600">
          Checking authentication...
        </p>
      </div>
    )
  }

  // If user is not logged in, redirect to Login
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // If logged in, show the protected page
  return <Outlet />
}

export default ProtectedRoute
