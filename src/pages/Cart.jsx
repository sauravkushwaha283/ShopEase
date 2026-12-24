
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { Trash2, Minus, Plus } from 'lucide-react'

function Cart() {
  const {
    cartItems,
    cartLoading,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    cartTotal
  } = useCart()

  // Loading state
  if (cartLoading) {
    return (
      <section className="max-w-5xl mx-auto px-4 py-20 text-center">
        <p className="text-xl font-semibold text-gray-600">
          Loading your cart...
        </p>
      </section>
    )
  }

  // Empty cart state
  if (cartItems.length === 0) {
    return (
      <section className="max-w-5xl mx-auto px-4 py-20 text-center">

        <div className="text-6xl">🛒</div>

        <h1 className="text-3xl font-bold mt-5">
          Your Cart is Empty
        </h1>

        <p className="text-gray-500 mt-3">
          Add some products to start shopping.
        </p>

        <Link
          to="/products"
          className="inline-block bg-blue-600 text-white px-7 py-3 rounded-lg mt-7 hover:bg-blue-700"
        >
          Continue Shopping
        </Link>

      </section>
    )
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">

      <h1 className="text-3xl font-bold mb-8">
        Shopping Cart ({cartItems.length} products)
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">

        {/* Cart Products */}
        <div className="lg:col-span-2 space-y-5">

          {cartItems.map((item) => (

            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm p-4 flex flex-col sm:flex-row gap-5"
            >

              <img
                src={item.image || item.image_url}
                alt={item.name}
                className="w-full sm:w-32 h-32 object-cover rounded-lg"
              />

              <div className="flex-1">

                <h2 className="text-lg font-bold">
                  {item.name}
                </h2>

                <p className="text-blue-600 font-semibold mt-2">
                  ₹{Number(item.price).toLocaleString('en-IN')}
                </p>

                <div className="flex items-center gap-3 mt-4">

                  <button
                    onClick={() => decreaseQuantity(item.id)}
                    className="border rounded-lg p-2 hover:bg-gray-100"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="font-semibold">
                    {item.quantity}
                  </span>

                  <button
                    onClick={() => increaseQuantity(item.id)}
                    disabled={item.quantity >= item.stock}
                    className="border rounded-lg p-2 hover:bg-gray-100 disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500 ml-auto hover:text-red-700"
                  >
                    <Trash2 size={20} />
                  </button>

                </div>

              </div>

              <div className="font-bold text-gray-900">
                ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
              </div>

            </div>

          ))}

        </div>

        {/* Order Summary */}
        <div className="bg-white shadow-sm rounded-xl p-6 h-fit">

          <h2 className="text-xl font-bold">
            Order Summary
          </h2>

          <div className="flex justify-between mt-6 text-gray-600">
            <span>Subtotal</span>
            <span>₹{cartTotal.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between mt-4 text-gray-600">
            <span>Delivery</span>
            <span>Free</span>
          </div>

          <hr className="my-5" />

          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-blue-600">
              ₹{cartTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <Link
  to="/checkout"
  className="block w-full text-center bg-blue-600 text-white py-3 rounded-lg mt-7 hover:bg-blue-700"
>
  Proceed to Checkout
</Link>

          <Link
            to="/products"
            className="block text-center text-blue-600 mt-5 hover:underline"
          >
            Continue Shopping
          </Link>

        </div>

      </div>

    </section>
  )
}

export default Cart
