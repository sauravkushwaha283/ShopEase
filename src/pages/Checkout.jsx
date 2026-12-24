
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

const emptyForm = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: ''
}

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState(emptyForm)
  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState('new')
  const [addressLoading, setAddressLoading] = useState(true)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function fetchAddresses() {
      if (!user) {
        setAddressLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('user_addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        const savedAddresses = data || []
        setAddresses(savedAddresses)

        const defaultAddress = savedAddresses.find(
          (address) => address.is_default
        )

        if (defaultAddress) {
          selectSavedAddress(defaultAddress)
        }
      }

      setAddressLoading(false)
    }

    fetchAddresses()
  }, [user])

  function selectSavedAddress(address) {
    setSelectedAddress(String(address.id))

    setFormData({
      fullName: address.full_name || '',
      phone: address.phone || '',
      address: [
        address.address_line,
        address.landmark
      ].filter(Boolean).join(', '),
      city: address.city || '',
      state: address.state || '',
      pincode: address.pincode || ''
    })

    setError('')
  }

  function handleAddressSelection(e) {
    const value = e.target.value

    setSelectedAddress(value)
    setError('')

    if (value === 'new') {
      setFormData(emptyForm)
      return
    }

    const address = addresses.find(
      (item) => String(item.id) === value
    )

    if (address) {
      selectSavedAddress(address)
    }
  }

  function handleChange(e) {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (cartItems.length === 0) {
      setError('Your cart is empty.')
      return
    }

    if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      setError('Please enter a valid 10-digit phone number.')
      return
    }

    if (!/^[0-9]{6}$/.test(formData.pincode.trim())) {
      setError('Please enter a valid 6-digit PIN code.')
      return
    }

    if (
      !formData.fullName.trim() ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.state.trim()
    ) {
      setError('Please fill all required fields.')
      return
    }

    setLoading(true)

    try {
      const { data, error: orderError } = await supabase.rpc(
        'place_cod_order',
        {
          p_full_name: formData.fullName.trim(),
          p_phone: formData.phone.trim(),
          p_address: formData.address.trim(),
          p_city: formData.city.trim(),
          p_state: formData.state.trim(),
          p_pincode: formData.pincode.trim()
        }
      )

      if (orderError) {
        throw orderError
      }

      
if (!data) {
  throw new Error('Order could not be created.')
}

// Send order confirmation email
const { error: emailError } = await supabase.functions.invoke(
  'send-order-email',
  {
    body: {
      orderId: data
    }
  }
)

if (emailError) {
  console.error('Order email error:', emailError)
}

// Clear cart after successful order
await clearCart()

// Navigate to confirmation page
navigate(`/order-success/${data}`)

    } catch (err) {
      console.error('Order placement error:', err)
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto text-center py-20">
        <h1 className="text-3xl font-bold">
          Your Cart is Empty
        </h1>

        <Link
          to="/products"
          className="inline-block mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">

      <h1 className="text-3xl font-bold mb-8">
        Checkout
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">

        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">

          <h2 className="text-xl font-bold mb-6">
            Delivery Information
          </h2>

          {addressLoading ? (
            <p className="text-gray-500 mb-5">
              Loading saved addresses...
            </p>
          ) : (
            <div className="mb-6">

              <div className="flex justify-between items-center gap-3 mb-3">
                <label className="font-medium">
                  Select Delivery Address
                </label>

                <Link
                  to="/addresses"
                  className="text-blue-600 text-sm hover:underline"
                >
                  Manage Addresses
                </Link>
              </div>

              <select
                value={selectedAddress}
                onChange={handleAddressSelection}
                className="w-full border rounded-lg p-3 bg-white"
              >
                <option value="new">
                  + Enter a New Address
                </option>

                {addresses.map((address) => (
                  <option key={address.id} value={String(address.id)}>
                    {address.full_name} - {address.city}, {address.pincode}
                    {address.is_default ? ' (Default)' : ''}
                  </option>
                ))}
              </select>

              {selectedAddress !== 'new' && (
                <p className="text-sm text-green-600 mt-2">
                  Saved address selected successfully.
                </p>
              )}

            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block font-medium mb-2">
                Full Name
              </label>

              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter full name"
                className="w-full border rounded-lg p-3"
                required
              />
            </div>

            <div>
              <label className="block font-medium mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="10 digit mobile number"
                maxLength={10}
                className="w-full border rounded-lg p-3"
                required
              />
            </div>

            <div>
              <label className="block font-medium mb-2">
                Complete Address
              </label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="House number, street, area, landmark"
                rows="3"
                className="w-full border rounded-lg p-3"
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">

              <div>
                <label className="block font-medium mb-2">
                  City
                </label>

                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-2">
                  State
                </label>

                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                  required
                />
              </div>

            </div>

            <div>
              <label className="block font-medium mb-2">
                PIN Code
              </label>

              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                placeholder="6 digit PIN code"
                maxLength={6}
                className="w-full border rounded-lg p-3"
                required
              />
            </div>

            <div className="border rounded-lg p-4 bg-blue-50">
              <p className="font-semibold">
                Payment Method
              </p>

              <p className="text-sm text-gray-600 mt-2">
                Cash on Delivery (COD)
              </p>

              <p className="text-xs text-gray-500 mt-1">
                Pay when your order is delivered.
              </p>
            </div>

            {error && (
              <p className="text-red-600 text-sm">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || addressLoading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Placing Order...' : 'Place COD Order'}
            </button>

          </form>

        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm h-fit">

          <h2 className="text-xl font-bold mb-5">
            Order Summary
          </h2>

          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex justify-between gap-3 mb-4 text-sm"
            >
              <span className="text-gray-600">
                {item.name} × {item.quantity}
              </span>

              <span className="font-semibold">
                ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
              </span>
            </div>
          ))}

          <hr className="my-4"/>

          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>

            <span className="text-blue-600">
              ₹{cartTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <p className="text-green-600 text-sm mt-4">
            Free Delivery
          </p>

        </div>

      </div>

    </div>
  )
}

export default Checkout
