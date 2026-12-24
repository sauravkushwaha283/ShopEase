
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

function Wishlist() {
  const { user } = useAuth()
  const { addToCart } = useCart()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchWishlist() {
    if (!user) {
      setProducts([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('wishlist_items')
      .select(`
        id,
        product_id,
        products (
          id,
          name,
          description,
          price,
          image_url,
          stock,
          is_active
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      const wishlistProducts = (data || [])
        .filter((item) => item.products?.is_active)
        .map((item) => ({
          ...item.products,
          wishlist_id: item.id,
          image: item.products.image_url,
        }))

      setProducts(wishlistProducts)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchWishlist()
  }, [user])

  async function removeWishlist(product) {
    const { error } = await supabase
      .from('wishlist_items')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', product.id)

    if (error) {
      setError(error.message)
    } else {
      setProducts((previous) =>
        previous.filter((item) => item.id !== product.id)
      )
    }
  }

  function handleAddToCart(product) {
    const success = addToCart(product)

    if (!success) {
      alert('Product stock limit reached!')
    } else {
      alert('Product added to cart!')
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center">
        Loading wishlist...
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-20 text-center text-red-600">
        {error}
      </div>
    )
  }

  return (
    <section className="mx-auto min-h-screen max-w-7xl px-4 py-12">

      <div className="mb-8 flex items-center gap-3">
        <Heart className="fill-red-500 text-red-500" size={30} />

        <h1 className="text-3xl font-bold">
          My Wishlist
        </h1>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <Heart size={50} className="mx-auto text-gray-300" />

          <h2 className="mt-4 text-xl font-bold">
            Your Wishlist is Empty
          </h2>

          <p className="mt-2 text-gray-500">
            Save your favourite products here.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {products.map((product) => (
            <div
              key={product.id}
              className="overflow-hidden rounded-xl bg-white shadow-sm"
            >

              <div className="h-48 bg-gray-100">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-4">

                <h2 className="font-semibold">
                  {product.name}
                </h2>

                <p className="mt-2 text-xl font-bold text-blue-600">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">

                  <Link
                    to={`/products/${product.id}`}
                    className="rounded-lg bg-gray-100 px-3 py-2 text-sm"
                  >
                    View Details
                  </Link>

                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock <= 0}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white disabled:bg-gray-400"
                  >
                    Add to Cart
                  </button>

                  <button
                    onClick={() => removeWishlist(product)}
                    className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>

                </div>

              </div>
            </div>
          ))}

        </div>
      )}

    </section>
  )
}

export default Wishlist
