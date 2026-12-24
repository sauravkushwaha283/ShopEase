
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'

function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { user } = useAuth()

  const [isWishlisted, setIsWishlisted] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)

  const [ratingData, setRatingData] = useState({
    average: 0,
    count: 0
  })

  // Check Wishlist
  useEffect(() => {
    let active = true

    async function checkWishlist() {
      setIsWishlisted(false)

      if (!user) return

      const { data, error } = await supabase
        .from('wishlist_items')
        .select('id')
        .eq('user_id', user.id)
        .eq('product_id', product.id)
        .maybeSingle()

      if (active && !error) {
        setIsWishlisted(!!data)
      }
    }

    checkWishlist()

    return () => {
      active = false
    }
  }, [user, product.id])

  // Fetch Product Ratings
  useEffect(() => {
    let active = true

    async function fetchRating() {
      const { data, error } = await supabase
        .from('product_reviews')
        .select('rating')
        .eq('product_id', product.id)

      if (error) {
        console.error('Rating fetching error:', error)
        return
      }

      if (active) {
        const count = data.length

        const average = count > 0
          ? data.reduce((total, item) => total + item.rating, 0) / count
          : 0

        setRatingData({
          average,
          count
        })
      }
    }

    fetchRating()

    return () => {
      active = false
    }
  }, [product.id])

  // Display Stars
  function renderStars(rating) {
    const roundedRating = Math.round(rating)

    return (
      <span className="text-yellow-500">
        {'★'.repeat(roundedRating)}
        <span className="text-gray-300">
          {'★'.repeat(5 - roundedRating)}
        </span>
      </span>
    )
  }

  // Add to Cart
  const handleAddToCart = () => {
    const success = addToCart(product)

    if (!success) {
      alert('Product stock limit reached!')
    }
  }

  // Wishlist
  async function handleWishlist() {
    if (!user) {
      alert('Please login to use Wishlist!')
      return
    }

    if (wishlistLoading) return

    setWishlistLoading(true)

    try {
      if (isWishlisted) {
        const { error } = await supabase
          .from('wishlist_items')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', product.id)

        if (error) throw error

        setIsWishlisted(false)

      } else {
        const { error } = await supabase
          .from('wishlist_items')
          .insert({
            user_id: user.id,
            product_id: product.id
          })

        if (error) throw error

        setIsWishlisted(true)
      }
    } catch (err) {
      alert(err.message)
    } finally {
      setWishlistLoading(false)
    }
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-lg">

      {/* Product Image */}
      <div className="relative h-52 overflow-hidden bg-gray-100">

        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          disabled={wishlistLoading}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md disabled:opacity-50"
        >
          <Heart
            size={21}
            className={
              isWishlisted
                ? 'fill-red-500 text-red-500'
                : 'text-gray-600'
            }
          />
        </button>

      </div>

      {/* Product Information */}
      <div className="p-4">

        <p className="text-sm text-gray-400">
          {product.category}
        </p>

        <h3 className="mt-1 font-semibold text-gray-800">
          {product.name}
        </h3>

        {/* Product Rating */}
        <div className="mt-2 flex flex-wrap items-center gap-2">

          {ratingData.count > 0 ? (
            <>
              {renderStars(ratingData.average)}

              <span className="text-sm font-semibold text-gray-700">
                {ratingData.average.toFixed(1)}
              </span>

              <span className="text-xs text-gray-500">
                ({ratingData.count} reviews)
              </span>
            </>
          ) : (
            <span className="text-xs text-gray-400">
              No reviews yet
            </span>
          )}

        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-3 inline-block text-sm text-blue-600 hover:underline"
        >
          View Details →
        </Link>

        {/* Price and Cart */}
        <div className="mt-4 flex items-center justify-between gap-2">

          <span className="text-xl font-bold text-blue-600">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </span>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>

        </div>

      </div>

    </div>
  )
}

export default ProductCard
