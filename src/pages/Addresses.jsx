
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

const emptyForm = {
  full_name: '',
  phone: '',
  address_line: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  is_default: false
}

function Addresses() {
  const { user } = useAuth()

  const [addresses, setAddresses] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  async function fetchAddresses() {
    if (!user) return

    setLoading(true)

    const { data, error } = await supabase
      .from('user_addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      setErrorMessage(error.message)
    } else {
      setAddresses(data || [])
      setErrorMessage('')
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchAddresses()
  }, [user])

  function handleChange(e) {
    const { name, value, checked, type } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  function handleEdit(address) {
    setEditingId(address.id)

    setForm({
      full_name: address.full_name || '',
      phone: address.phone || '',
      address_line: address.address_line || '',
      landmark: address.landmark || '',
      city: address.city || '',
      state: address.state || '',
      pincode: address.pincode || '',
      is_default: address.is_default || false
    })

    setMessage('')
    setErrorMessage('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
    setErrorMessage('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    setMessage('')
    setErrorMessage('')

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      setErrorMessage('Enter a valid 10-digit phone number.')
      return
    }

    if (!/^[0-9]{6}$/.test(form.pincode.trim())) {
      setErrorMessage('Enter a valid 6-digit PIN code.')
      return
    }

    setSaving(true)

    const payload = {
      ...form,
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      address_line: form.address_line.trim(),
      landmark: form.landmark.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      updated_at: new Date().toISOString()
    }

    const { error } = editingId
      ? await supabase
          .from('user_addresses')
          .update(payload)
          .eq('id', editingId)
          .eq('user_id', user.id)
      : await supabase
          .from('user_addresses')
          .insert({
            ...payload,
            user_id: user.id
          })

    if (error) {
      setErrorMessage(error.message)
    } else {
      setMessage(
        editingId
          ? 'Address updated successfully!'
          : 'Address saved successfully!'
      )

      resetForm()
      await fetchAddresses()
    }

    setSaving(false)
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this address?'
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('user_addresses')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      setErrorMessage(error.message)
    } else {
      setMessage('Address deleted successfully!')
      await fetchAddresses()
    }
  }

  async function handleDefault(address) {
    setMessage('')
    setErrorMessage('')

    const { error: clearError } = await supabase
      .from('user_addresses')
      .update({ is_default: false })
      .eq('user_id', user.id)

    if (clearError) {
      setErrorMessage(clearError.message)
      return
    }

    const { error } = await supabase
      .from('user_addresses')
      .update({ is_default: true })
      .eq('id', address.id)
      .eq('user_id', user.id)

    if (error) {
      setErrorMessage(error.message)
    } else {
      setMessage('Default address updated!')
      await fetchAddresses()
    }
  }

  if (loading) {
    return (
      <div className="text-center py-20">
        Loading addresses...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-4xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Addresses
            </h1>
            <p className="text-gray-500 mt-2">
              Manage your delivery addresses.
            </p>
          </div>

          <Link
            to="/account"
            className="text-blue-600 hover:underline"
          >
            Back to Account
          </Link>
        </div>

        <div className="bg-white border rounded-xl p-6 shadow-sm mb-8">
          <h2 className="text-xl font-semibold mb-6">
            {editingId ? 'Edit Address' : 'Add New Address'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid sm:grid-cols-2 gap-4">
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Full Name"
                required
                maxLength={100}
                className="border rounded-lg p-3 w-full"
              />

              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="10-digit Phone Number"
                type="tel"
                maxLength={10}
                required
                className="border rounded-lg p-3 w-full"
              />
            </div>

            <input
              name="address_line"
              value={form.address_line}
              onChange={handleChange}
              placeholder="House No, Street, Area"
              required
              maxLength={300}
              className="border rounded-lg p-3 w-full"
            />

            <input
              name="landmark"
              value={form.landmark}
              onChange={handleChange}
              placeholder="Landmark (Optional)"
              maxLength={150}
              className="border rounded-lg p-3 w-full"
            />

            <div className="grid sm:grid-cols-3 gap-4">
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="City"
                required
                maxLength={100}
                className="border rounded-lg p-3 w-full"
              />

              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="State"
                required
                maxLength={100}
                className="border rounded-lg p-3 w-full"
              />

              <input
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                placeholder="6-digit PIN"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                className="border rounded-lg p-3 w-full"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="is_default"
                checked={form.is_default}
                onChange={handleChange}
                className="w-4 h-4"
              />
              Set as default address
            </label>

            {message && (
              <p className="text-green-600 text-sm">
                {message}
              </p>
            )}

            {errorMessage && (
              <p className="text-red-600 text-sm">
                {errorMessage}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Address'
                    : 'Save Address'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="border px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              )}
            </div>

          </form>
        </div>

        <h2 className="text-xl font-bold mb-4">
          Saved Addresses ({addresses.length})
        </h2>

        {addresses.length === 0 ? (
          <div className="bg-white border rounded-xl p-8 text-center">
            <p className="text-gray-500">
              No saved addresses yet.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {addresses.map((address) => (
              <div
                key={address.id}
                className="bg-white border rounded-xl p-5 shadow-sm"
              >
                <div className="flex justify-between items-center gap-2 mb-3">
                  <h3 className="font-semibold text-gray-900">
                    {address.full_name}
                  </h3>

                  {address.is_default && (
                    <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full">
                      Default
                    </span>
                  )}
                </div>

                <p className="text-gray-600 text-sm leading-6">
                  {address.address_line}
                  <br />
                  {address.landmark && (
                    <>
                      {address.landmark}
                      <br />
                    </>
                  )}
                  {address.city}, {address.state} - {address.pincode}
                  <br />
                  Phone: {address.phone}
                </p>

                <div className="flex flex-wrap gap-3 mt-5">
                  <button
                    onClick={() => handleEdit(address)}
                    className="text-blue-600 text-sm font-medium"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(address.id)}
                    className="text-red-600 text-sm font-medium"
                  >
                    Delete
                  </button>

                  {!address.is_default && (
                    <button
                      onClick={() => handleDefault(address)}
                      className="text-green-600 text-sm font-medium"
                    >
                      Set Default
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

export default Addresses
