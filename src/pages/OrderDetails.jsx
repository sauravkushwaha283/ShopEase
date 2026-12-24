
import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

function OrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function fetchOrderDetails() {
    setLoading(true)
    setError('')

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle()

    if (orderError) {
      setError(orderError.message)
      setLoading(false)
      return
    }

    if (!orderData) {
      setError('Order not found.')
      setLoading(false)
      return
    }

    const { data: itemData, error: itemError } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId)

    if (itemError) {
      setError(itemError.message)
    } else {
      setOrder(orderData)
      setItems(itemData || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchOrderDetails()
  }, [orderId])

  async function handleCancelOrder() {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    )

    if (!confirmed) return

    setCancelling(true)
    setError('')
    setMessage('')

    try {
      const { data, error: cancelError } = await supabase.rpc(
        'customer_cancel_order',
        {
          p_order_id: Number(orderId)
        }
      )

      if (cancelError) {
        throw cancelError
      }

      if (!data) {
        throw new Error('Order cancellation failed.')
      }

      setMessage('Your order has been cancelled successfully.')

      await fetchOrderDetails()

    } catch (err) {
      console.error('Order cancellation error:', err)
      setError(err.message || 'Unable to cancel order.')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-20">
        Loading order details...
      </div>
    )
  }

  if (error && !order) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600">{error}</p>
        <Link
          to="/my-orders"
          className="text-blue-600 mt-4 inline-block"
        >
          Back to My Orders
        </Link>
      </div>
    )
  }

  if (!order) return null

  const canCancel = order.order_status === 'placed'

  const statusColors = {
    placed: 'text-blue-600 bg-blue-50',
    processing: 'text-yellow-700 bg-yellow-50',
    shipped: 'text-purple-600 bg-purple-50',
    delivered: 'text-green-600 bg-green-50',
    cancelled: 'text-red-600 bg-red-50'
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">

      <Link
        to="/my-orders"
        className="text-blue-600 hover:underline"
      >
        ← Back to My Orders
      </Link>

      <h1 className="text-3xl font-bold mt-6 mb-8">
        Order Details #{order.id}
      </h1>

      {message && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-6">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Order Information */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">

        <h2 className="text-xl font-bold mb-5">
          Order Information
        </h2>

        <div className="grid sm:grid-cols-2 gap-5 text-sm">

          <div>
            <p className="text-gray-500">Order Date</p>
            <p className="font-semibold mt-1">
              {new Date(order.created_at).toLocaleString('en-IN')}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Payment Method</p>
            <p className="font-semibold mt-1">
              {order.payment_method}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Order Status</p>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold capitalize ${
              statusColors[order.order_status] || 'bg-gray-100 text-gray-700'
            }`}>
              {order.order_status}
            </span>
          </div>

          <div>
            <p className="text-gray-500">Payment Status</p>
            <p className="text-orange-500 font-semibold mt-1 capitalize">
              {order.payment_status}
            </p>
          </div>

        </div>

        {canCancel && (
          <div className="border-t mt-6 pt-5">
            <p className="text-sm text-gray-500 mb-3">
              You can cancel this order while it is still placed.
            </p>

            <button
              onClick={handleCancelOrder}
              disabled={cancelling}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          </div>
        )}

        {order.order_status === 'cancelled' && (
          <p className="text-red-600 font-medium mt-5">
            This order has been cancelled.
          </p>
        )}

      </div>

      {/* Delivery Information */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">

        <h2 className="text-xl font-bold mb-5">
          Delivery Information
        </h2>

        <p className="font-semibold">{order.full_name}</p>
        <p className="text-gray-600 mt-2">{order.phone}</p>
        <p className="text-gray-600 mt-2">{order.address}</p>
        <p className="text-gray-600">
          {order.city}, {order.state} - {order.pincode}
        </p>

      </div>

      {/* Products */}
      <div className="bg-white rounded-xl shadow-sm p-6">

        <h2 className="text-xl font-bold mb-5">
          Ordered Products
        </h2>

        {items.map((item) => (
          <div
            key={item.id}
            className="flex justify-between gap-4 py-4 border-b"
          >

            <div>
              <p className="font-semibold">
                {item.product_name}
              </p>

              <p className="text-sm text-gray-500 mt-1">
                ₹{Number(item.unit_price).toLocaleString('en-IN')} × {item.quantity}
              </p>
            </div>

            <p className="font-bold">
              ₹{(Number(item.unit_price) * item.quantity).toLocaleString('en-IN')}
            </p>

          </div>
        ))}

        <div className="flex justify-between text-xl font-bold mt-6">
          <span>Total Amount</span>

          <span className="text-blue-600">
            ₹{Number(order.total_amount).toLocaleString('en-IN')}
          </span>
        </div>

      </div>

    </div>
  )
}

export default OrderDetails
