
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

function Account() {
  const { user, signOut } = useAuth()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  useEffect(() => {
    async function fetchProfile() {
      if (!user) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', user.id)
        .maybeSingle()

      if (error) {
        setMessage(error.message)
        setMessageType('error')
      } else if (data) {
        setFullName(data.full_name || '')
        setPhone(data.phone || '')
      }

      setLoading(false)
    }

    fetchProfile()
  }, [user])

  async function handleSave(e) {
    e.preventDefault()
    setMessage('')

    const trimmedName = fullName.trim()
    const trimmedPhone = phone.trim()

    if (!trimmedName) {
      setMessage('Please enter your full name.')
      setMessageType('error')
      return
    }

    if (!/^[0-9]{10}$/.test(trimmedPhone)) {
      setMessage('Please enter a valid 10-digit phone number.')
      setMessageType('error')
      return
    }

    setSaving(true)

    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        full_name: trimmedName,
        phone: trimmedPhone,
        updated_at: new Date().toISOString()
      })

    if (error) {
      setMessage(error.message)
      setMessageType('error')
    } else {
      setFullName(trimmedName)
      setPhone(trimmedPhone)
      setMessage('Profile updated successfully!')
      setMessageType('success')
    }

    setSaving(false)
  }

  async function handleLogout() {
    setLoggingOut(true)
    await signOut()
    setLoggingOut(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-3xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            My Account
          </h1>
          <p className="text-gray-500 mt-2">
            Manage your profile and account information.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">

          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
              {(fullName || user?.email || 'U')
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {fullName || 'Welcome to ShopEase'}
              </h2>
              <p className="text-sm text-gray-500">
                Customer Account
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                maxLength={100}
                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full border rounded-lg p-3 bg-gray-100 text-gray-500"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit phone number"
                maxLength={10}
                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {message && (
              <p className={`text-sm ${
                messageType === 'error'
                  ? 'text-red-600'
                  : 'text-green-600'
              }`}>
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

          </form>

          <div className="border-t mt-8 pt-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              Account Information
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Account Email</span>
                <span className="text-gray-800 break-all text-right">
                  {user?.email || 'Not available'}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Account ID</span>
                <span className="text-gray-800 text-right break-all max-w-[60%]">
                  {user?.id || 'Not available'}
                </span>
              </div>
            </div>
          </div>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

          <Link
            to="/my-orders"
            className="bg-white border rounded-xl p-5 hover:shadow-md transition"
          >
            <h3 className="font-semibold text-gray-900">
              My Orders
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              View your orders and track their status.
            </p>
          </Link>

          <Link
            to="/wishlist"
            className="bg-white border rounded-xl p-5 hover:shadow-md transition"
          >
            <h3 className="font-semibold text-gray-900">
              My Wishlist
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              View your saved favourite products.
            </p>
          </Link>
          <Link
  to="/addresses"
  className="bg-white border rounded-xl p-5 hover:shadow-md transition sm:col-span-2"
>
  <h3 className="font-semibold text-gray-900">
    My Addresses
  </h3>

  <p className="text-sm text-gray-500 mt-1">
    Add, edit and manage your delivery addresses.
  </p>
</Link>

        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-6 w-full border border-red-500 text-red-600 py-3 rounded-xl font-medium hover:bg-red-50 disabled:opacity-50"
        >
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>

      </div>
    </div>
  )
}

export default Account
