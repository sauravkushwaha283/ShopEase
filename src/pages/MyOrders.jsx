
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

const orderSteps = [
  'placed',
  'processing',
  'shipped',
  'delivered',
]

function OrderTimeline({ status }) {
  const currentStatus = status?.toLowerCase()
  const isCancelled = currentStatus === 'cancelled'
  const currentIndex = orderSteps.indexOf(currentStatus)

  if (isCancelled) {
    return (
      <div className="mt-5 rounded-lg bg-red-50 p-4">
        <p className="font-semibold text-red-700">
          ✕ Order Cancelled
        </p>
        <p className="mt-1 text-sm text-red-600">
          This order has been cancelled.
        </p>
      </div>
    )
  }

  return (
    <div className="mt-6">
      <h3 className="mb-5 font-semibold text-gray-800">
        Order Tracking
      </h3>

      <div className="flex items-start">
        {orderSteps.map((step, index) => {
          const completed = index <= currentIndex
          const isCurrent = index === currentIndex

          return (
            <div
              key={step}
              className="relative flex flex-1 flex-col items-center"
            >
              {index !== 0 && (
                <div
                  className={`absolute right-1/2 top-3 h-1 w-full ${
                    index <= currentIndex
                      ? 'bg-green-500'
                      : 'bg-gray-200'
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  completed
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {completed ? '✓' : index + 1}
              </div>

              <span
                className={`mt-2 text-center text-xs capitalize sm:text-sm ${
                  isCurrent
                    ? 'font-bold text-green-700'
                    : completed
                      ? 'text-green-600'
                      : 'text-gray-400'
                }`}
              >
                {step}
              </span>

              {isCurrent && (
                <span className="mt-1 text-[10px] font-semibold text-green-600">
                  CURRENT
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MyOrders() {
  const { user } = useAuth()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchOrders() {
      if (!user) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setOrders(data || [])
      }

      setLoading(false)
    }

    fetchOrders()
  }, [user])

  if (loading) {
    return (
      <div className="py-20 text-center">
        Loading your orders...
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-20 text-center text-red-600">
        {error}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">

      <h1 className="mb-8 text-3xl font-bold">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">

          <div className="text-5xl">📦</div>

          <h2 className="mt-4 text-xl font-bold">
            No Orders Yet
          </h2>

          <p className="mt-2 text-gray-500">
            Your orders will appear here.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white"
          >
            Start Shopping
          </Link>

        </div>
      ) : (

        <div className="space-y-5">

          {orders.map((order) => (

            <div
              key={order.id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >

              <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">

                <div>
                  <p className="text-sm text-gray-500">
                    Order ID
                  </p>

                  <h2 className="text-lg font-bold text-blue-600">
                    #{order.id}
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('en-IN')}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Total Amount
                  </p>

                  <p className="text-xl font-bold">
                    ₹{Number(order.total_amount).toLocaleString('en-IN')}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Payment Method
                  </p>

                  <p className="font-semibold">
                    {order.payment_method}
                  </p>
                </div>

              </div>

              <hr className="my-5" />

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex flex-wrap gap-6">

                  <div>
                    <p className="text-sm text-gray-500">
                      Order Status
                    </p>

                    <span
                      className={`font-semibold capitalize ${
                        order.order_status === 'cancelled'
                          ? 'text-red-600'
                          : 'text-green-600'
                      }`}
                    >
                      {order.order_status}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Payment Status
                    </p>

                    <span className="font-semibold capitalize text-orange-500">
                      {order.payment_status}
                    </span>
                  </div>

                </div>

                <Link
                  to={`/order-details/${order.id}`}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                >
                  View Details
                </Link>

              </div>

              <OrderTimeline status={order.order_status} />

            </div>

          ))}

        </div>
      )}

    </div>
  )
}

export default MyOrders
