
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [message, setMessage] = useState('')

  const statuses = [
    'placed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ]

  async function fetchOrders() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase.rpc(
      'admin_get_all_orders'
    )

    if (error) {
      setError(error.message)
    } else {
      setOrders(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  async function updateOrderStatus(orderId, newStatus) {
    setUpdatingId(orderId)
    setMessage('')
    setError('')

    const { error } = await supabase.rpc(
      'admin_update_order_status',
      {
        p_order_id: orderId,
        p_status: newStatus,
      }
    )

    if (error) {
      setError(error.message)
    } else {
      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, order_status: newStatus }
            : order
        )
      )

      setMessage(`Order #${orderId} updated to ${newStatus}.`)
    }

    setUpdatingId(null)
  }

  const getStatusStyle = (status) => {
    const styles = {
      placed: 'bg-blue-100 text-blue-700',
      processing: 'bg-yellow-100 text-yellow-700',
      shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    }

    return styles[status?.toLowerCase()] ||
      'bg-gray-100 text-gray-700'
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Orders Management
            </h1>
            <p className="mt-2 text-gray-500">
              Manage all customer orders.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Refresh Orders
          </button>
        </div>

        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            Error: {error}
          </p>
        )}

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow-sm">
            No orders found.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Update Status</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4 font-semibold">
                      #{order.id}
                    </td>

                    <td className="p-4">
                      {order.full_name}
                    </td>

                    <td className="p-4">
                      {order.phone}
                    </td>

                    <td className="p-4 font-semibold">
                      ₹{Number(order.total_amount).toLocaleString('en-IN')}
                    </td>

                    <td className="p-4">
                      {order.payment_method}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusStyle(order.order_status)}`}
                      >
                        {order.order_status}
                      </span>
                    </td>

                    <td className="p-4">
                      <select
                        value={order.order_status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value)
                        }
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 disabled:opacity-50"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </option>
                        ))}
                      </select>

                      {updatingId === order.id && (
                        <p className="mt-1 text-xs text-gray-500">
                          Updating...
                        </p>
                      )}
                    </td>

                    <td className="p-4">
                      {new Date(order.created_at).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminOrders
