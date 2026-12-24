
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

function ProductReviews({ productId }) {
  const { user } = useAuth()

  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState('')

  // Fetch Reviews
  async function fetchReviews() {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('product_reviews')
        .select('id, rating, review, created_at, user_id')
        .eq('product_id', productId)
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
  }, [productId])

  // Average Rating
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, item) => total + item.rating, 0) /
        reviews.length
      : 0

  // Current user's review
  const existingReview = reviews.find(
    (item) => item.user_id === user?.id
  )

  // Display Stars
  function renderStars(value) {
    return (
      <span className="text-yellow-500">
        {'★'.repeat(value)}
        <span className="text-gray-300">
          {'★'.repeat(5 - value)}
        </span>
      </span>
    )
  }

  // Submit or Update Review
  async function handleSubmit(e) {
    e.preventDefault()

    setError(null)
    setMessage('')

    if (!user) {
      setError('Please login to submit a review.')
      return
    }

    if (reviewText.trim().length < 5) {
      setError('Review must contain at least 5 characters.')
      return
    }

    try {
      setSubmitting(true)

      const { error } = await supabase
        .from('product_reviews')
        .upsert(
          {
            user_id: user.id,
            product_id: productId,
            rating,
            review: reviewText.trim(),
            updated_at: new Date().toISOString()
          },
          {
            onConflict: 'user_id,product_id'
          }
        )

      if (error) throw error

      setReviewText('')
      setRating(5)
      setMessage('Your review has been submitted successfully!')

      await fetchReviews()

    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Load Existing Review for Editing
  function handleEditReview() {
    if (!existingReview) return

    setRating(existingReview.rating)
    setReviewText(existingReview.review)
    setError(null)
    setMessage('You can now edit your review.')

    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth'
    })
  }

  // Delete Review
  async function handleDeleteReview(reviewId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete your review?'
    )

    if (!confirmed) return

    try {
      setDeletingId(reviewId)
      setError(null)
      setMessage('')

      const { error } = await supabase
        .from('product_reviews')
        .delete()
        .eq('id', reviewId)
        .eq('user_id', user.id)

      if (error) throw error

      setMessage('Your review has been deleted successfully!')

      // Clear form if deleted review was being edited
      setReviewText('')
      setRating(5)

      await fetchReviews()

    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="mt-16 border-t pt-10">

      {/* Heading */}
      <h2 className="text-3xl font-bold text-gray-900">
        Customer Reviews
      </h2>

      {/* Average Rating */}
      <div className="mt-6 rounded-xl bg-gray-50 p-6">

        <p className="text-4xl font-bold text-gray-900">
          {averageRating.toFixed(1)} / 5
        </p>

        <div className="mt-2 text-xl">
          {renderStars(Math.round(averageRating))}
        </div>

        <p className="mt-2 text-sm text-gray-500">
          Based on {reviews.length} review(s)
        </p>

      </div>

      {/* Review Form */}
      <div className="mt-8 rounded-xl border p-6">

        <h3 className="text-xl font-bold text-gray-900">
          {existingReview ? 'Update Your Review' : 'Write a Review'}
        </h3>

        {!user ? (
          <p className="mt-4 text-gray-600">
            Please{' '}
            <a href="/login" className="text-blue-600 underline">
              login
            </a>{' '}
            to write a review.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5">

            {/* Rating */}
            <label className="block font-semibold">
              Your Rating
            </label>

            <div className="mt-2 flex gap-2">

              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className={`text-3xl ${
                    star <= rating
                      ? 'text-yellow-500'
                      : 'text-gray-300'
                  }`}
                >
                  ★
                </button>
              ))}

            </div>

            {/* Review Text */}
            <label className="mt-5 block font-semibold">
              Your Review
            </label>

            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your experience with this product..."
              rows="4"
              maxLength={1000}
              required
              className="mt-2 w-full rounded-lg border p-3 outline-none focus:border-blue-500"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {reviewText.length}/1000
            </p>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-4 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
            >
              {submitting
                ? 'Submitting...'
                : existingReview
                  ? 'Update Review'
                  : 'Submit Review'}
            </button>

          </form>
        )}

        {/* Messages */}
        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p className="mt-4 text-sm text-green-600">
            {message}
          </p>
        )}

      </div>

      {/* Reviews List */}
      <div className="mt-8">

        <h3 className="mb-5 text-xl font-bold text-gray-900">
          All Reviews ({reviews.length})
        </h3>

        {loading && (
          <p className="text-gray-500">
            Loading reviews...
          </p>
        )}

        {!loading && reviews.length === 0 && (
          <p className="rounded-lg bg-gray-50 p-5 text-gray-500">
            No reviews yet. Be the first to review this product!
          </p>
        )}

        {!loading && reviews.map((item) => (

          <div
            key={item.id}
            className="mb-4 rounded-xl border p-5"
          >

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                {renderStars(item.rating)}
              </div>

              <p className="text-sm text-gray-400">
                {new Date(item.created_at).toLocaleDateString('en-IN')}
              </p>

            </div>

            <p className="mt-3 leading-7 text-gray-700">
              {item.review}
            </p>

            {/* Own Review Actions */}
            {item.user_id === user?.id && (

              <div className="mt-4 flex flex-wrap items-center gap-4">

                <span className="text-xs font-semibold text-blue-600">
                  Your Review
                </span>

                <button
                  type="button"
                  onClick={handleEditReview}
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteReview(item.id)}
                  disabled={deletingId === item.id}
                  className="text-sm font-semibold text-red-600 hover:underline disabled:text-gray-400"
                >
                  {deletingId === item.id
                    ? 'Deleting...'
                    : 'Delete'}
                </button>

              </div>

            )}

          </div>

        ))}

      </div>

    </section>
  )
}

export default ProductReviews
