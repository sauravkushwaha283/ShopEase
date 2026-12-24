
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck, Package, ArrowLeft } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

function Notifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) fetchNotifications()
  }, [user])

  async function fetchNotifications() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setNotifications(data || [])
    }

    setLoading(false)
  }

  async function markAsRead(id) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      setError(error.message)
      return
    }

    setNotifications(prev =>
      prev.map(item =>
        item.id === id ? { ...item, is_read: true } : item
      )
    )
  }

  async function markAllAsRead() {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false)

    if (error) {
      setError(error.message)
      return
    }

    setNotifications(prev =>
      prev.map(item => ({ ...item, is_read: true }))
    )
  }

  const unreadCount = notifications.filter(item => !item.is_read).length

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-orange-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              You have {unreadCount} unread notifications
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
            >
              <CheckCheck size={17} />
              Mark all as read
            </button>
          )}
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-xl bg-white p-12 text-center shadow-sm">
            <Bell className="mx-auto mb-3 text-slate-300" size={42} />
            <h2 className="text-lg font-semibold text-slate-800">
              No notifications yet
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your order updates will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map(item => (
              <div
                key={item.id}
                className={`rounded-xl border p-4 shadow-sm ${
                  item.is_read
                    ? 'border-slate-200 bg-white'
                    : 'border-orange-200 bg-orange-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-white p-3 text-orange-500">
                    <Package size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {item.title}
                      </h3>

                      {!item.is_read && (
                        <span className="rounded-full bg-orange-500 px-2 py-1 text-xs font-semibold text-white">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-slate-600">
                      {item.message}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {new Date(item.created_at).toLocaleString()}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4">
                      {item.order_id && (
                        <Link
                          to={`/order-details/${item.order_id}`}
                          onClick={() => {
                            if (!item.is_read) markAsRead(item.id)
                          }}
                          className="text-sm font-semibold text-orange-600 hover:underline"
                        >
                          View Order
                        </Link>
                      )}

                      {!item.is_read && (
                        <button
                          onClick={() => markAsRead(item.id)}
                          className="text-sm font-medium text-slate-600 hover:text-orange-600"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

export default Notifications
