
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [message, setMessage] = useState('')

  // Fetch all customer reviews
  async function fetchReviews() {
    try {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('product_reviews')
        .select(`
          id,
          user_id,
          product_id,
          rating,
          review,
          created_at,
          products (
            name
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      setReviews(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [])

  // Delete review using secure admin RPC
  async function handleDelete(reviewId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this customer review?'
    )

    if (!confirmed) return

    try {
      setDeletingId(reviewId)
      setError('')
      setMessage('')

      const { data, error } = await supabase.rpc(
        'admin_delete_product_review',
        {
          p_review_id: reviewId
        }
      )

      if (error) throw error

      if (!data) {
        throw new Error('Review not found or already deleted.')
      }

      setMessage('Review deleted successfully!')

      await fetchReviews()
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  function renderStars(rating) {
    return (
      <span className="text-yellow-500">
        {'★'.repeat(rating)}
        <span className="text-gray-300">
          {'★'.repeat(5 - rating)}
        </span>
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">

      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Customer Reviews
            </h1>

            <p className="mt-2 text-gray-500">
              View and manage customer product reviews.
            </p>
          </div>

          <button
            onClick={fetchReviews}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            Refresh Reviews
          </button>

        </div>

        {/* Messages */}
        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
            {message}
          </p>
        )}

        {/* Total Reviews */}
        <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-gray-500">
            Total Customer Reviews
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {reviews.length}
          </h2>
        </div>

        {/* Reviews */}
        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading reviews...
          </p>
        ) : reviews.length === 0 ? (
          <p className="rounded-xl border bg-white p-10 text-center text-gray-500">
            No customer reviews available.
          </p>
        ) : (
          <div className="space-y-5">

            {reviews.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >

                <div className="flex flex-wrap items-start justify-between gap-4">

                  <div className="flex-1">

                    <h3 className="text-lg font-bold text-gray-900">
                      {item.products?.name || `Product #${item.product_id}`}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      {renderStars(item.rating)}

                      <span className="text-sm font-semibold text-gray-700">
                        {item.rating}/5
                      </span>
                    </div>

                    <p className="mt-4 leading-7 text-gray-700">
                      {item.review}
                    </p>

                    <div className="mt-4 space-y-1 text-xs text-gray-400">

                      <p>
                        Customer ID: {item.user_id}
                      </p>

                      <p>
                        Review Date: {' '}
                        {new Date(item.created_at).toLocaleDateString('en-IN')}
                      </p>

                    </div>

                  </div>

                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-gray-400"
                  >
                    {deletingId === item.id
                      ? 'Deleting...'
                      : 'Delete Review'}
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  )
}

export default AdminReviews

