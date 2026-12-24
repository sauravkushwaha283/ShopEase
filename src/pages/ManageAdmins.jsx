
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function ManageAdmins() {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('admin')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()

    setLoading(true)
    setMessage('')
    setIsError(false)

    const { data, error } = await supabase.rpc(
      'admin_manage_user_role',
      {
        p_email: email.trim(),
        p_role: role
      }
    )

    if (error) {
      setMessage(error.message)
      setIsError(true)
    } else if (data) {
      setMessage(
        role === 'admin'
          ? 'User successfully promoted to Admin!'
          : 'Admin role successfully removed!'
      )
      setEmail('')
    } else {
      setMessage('Unable to update user role.')
      setIsError(true)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-3xl font-bold text-gray-900">
          Manage Admins
        </h1>

        <p className="text-gray-500 mt-2 mb-8">
          Manage administrator access for ShopEase.
        </p>

        <div className="bg-white border rounded-xl p-6 shadow-sm">

          <h2 className="text-xl font-bold mb-5">
            Update User Role
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block font-medium mb-2">
                Registered Customer Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                required
                className="w-full border rounded-lg p-3 outline-blue-500"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">
                Select Role
              </label>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full border rounded-lg p-3 bg-white"
              >
                <option value="admin">Admin</option>
                <option value="customer">Customer</option>
              </select>
            </div>

            {message && (
              <p className={`text-sm ${
                isError ? 'text-red-600' : 'text-green-600'
              }`}>
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update User Role'}
            </button>

          </form>

        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mt-6">
          <h3 className="font-semibold text-blue-900">
            Admin Security
          </h3>

          <p className="text-sm text-blue-800 mt-2">
            Only existing administrators can update user roles.
            The last administrator cannot be removed.
          </p>
        </div>

      </div>
    </div>
  )
}

export default ManageAdmins
