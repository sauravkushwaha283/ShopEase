
import { Link, useParams } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'

function OrderSuccess() {
  const { orderId } = useParams()

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">

      <div className="bg-white max-w-lg w-full p-8 rounded-2xl shadow-sm text-center">

        <div className="flex justify-center mb-5">
          <CheckCircle
            size={75}
            className="text-green-500"
          />
        </div>

        <h1 className="text-3xl font-bold text-gray-900">
          Order Placed Successfully!
        </h1>

        <p className="text-gray-500 mt-4">
          Thank you for shopping with ShopEase.
          Your order has been received.
        </p>

        <div className="bg-gray-50 rounded-xl p-5 mt-7">

          <p className="text-sm text-gray-500">
            Your Order ID
          </p>

          <p className="text-xl font-bold text-blue-600 mt-2">
            #{orderId}
          </p>

          <div className="border-t my-4"/>

          <div className="flex justify-between text-sm">
            <span>Payment Method</span>
            <span className="font-semibold">Cash on Delivery</span>
          </div>

          <div className="flex justify-between text-sm mt-3">
            <span>Payment Status</span>
            <span className="text-orange-500 font-semibold">
              Pending
            </span>
          </div>

          <div className="flex justify-between text-sm mt-3">
            <span>Order Status</span>
            <span className="text-green-600 font-semibold">
              Placed
            </span>
          </div>

        </div>

        <Link
          to="/products"
          className="block w-full bg-blue-600 text-white py-3 rounded-lg mt-7 hover:bg-blue-700 font-semibold"
        >
          Continue Shopping
        </Link>

        <Link
          to="/account"
          className="block text-blue-600 mt-4 hover:underline"
        >
          My Account
        </Link>

      </div>

    </div>
  )
}

export default OrderSuccess
