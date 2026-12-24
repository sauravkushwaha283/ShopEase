
import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

function AdminRoute() {
  const { user, loading: authLoading } = useAuth()

  const [isAdmin, setIsAdmin] = useState(false)
  const [checkingRole, setCheckingRole] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function checkAdminRole() {
      if (authLoading) return

      if (!user) {
        setCheckingRole(false)
        return
      }

      setCheckingRole(true)
      setError('')

      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle()

      if (!active) return

      if (error) {
        setError(error.message)
        setIsAdmin(false)
      } else {
        setIsAdmin(data?.role === 'admin')
      }

      setCheckingRole(false)
    }

    checkAdminRole()

    return () => {
      active = false
    }
  }, [user, authLoading])

  if (authLoading || checkingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Checking admin access...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (error) {
    return (
      <div className="text-center py-20 text-red-600">
        Unable to verify admin access: {error}
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default AdminRoute
