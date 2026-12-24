import ProductReviews from '../components/ProductReviews'
import { useCart } from '../context/CartContext'
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

function ProductDetails() {
    const { addToCart } = useCart()
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true)
        setError(null)
        setProduct(null)

        const { data, error } = await supabase
          .from('products')
          .select(`
            id,
            name,
            description,
            price,
            image_url,
            stock,
            categories (
              name
            )
          `)
          .eq('id', id)
          .eq('is_active', true)
          .maybeSingle()

        if (error) {
          throw error
        }

        setProduct(data)

      } catch (err) {
        console.error('Product details error:', err)
        setError(err.message)

      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  if (loading) {
    return (
      <p className="text-center py-20 text-gray-600">
        Loading product details...
      </p>
    )
  }

  if (error) {
    return (
      <p className="text-center py-20 text-red-600">
        Error: {error}
      </p>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">
          Product not found
        </h2>

        <Link
          to="/products"
          className="text-blue-600 mt-4 inline-block"
        >
          Back to Products
        </Link>
      </div>
    )
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-12">

      <div className="grid md:grid-cols-2 gap-10 items-center">

        {/* Product Image */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-96 object-cover"
          />
        </div>

        {/* Product Information */}
        <div>

          <p className="text-blue-600 font-semibold">
            {product.categories?.name || 'Uncategorized'}
          </p>

          <h1 className="text-4xl font-bold text-gray-900 mt-3">
            {product.name}
          </h1>

          <p className="text-3xl font-bold text-blue-600 mt-5">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </p>

          <p className="text-gray-600 mt-5 leading-7">
            {product.description || 'No description available.'}
          </p>

          <p className="mt-5 font-medium">
            {product.stock > 0 ? (
              <span className="text-green-600">
                In Stock: {product.stock} available
              </span>
            ) : (
              <span className="text-red-600">
                Out of Stock
              </span>
            )}
          </p>

          <button
  onClick={() => {
    const success = addToCart({
      ...product,
      image: product.image_url,
      category: product.categories?.name || 'Uncategorized'
    })

    if (!success) {
      alert('Product stock limit reached!')
    }
  }}
  disabled={product.stock <= 0}
  className="bg-blue-600 text-white px-8 py-3 rounded-lg mt-7 hover:bg-blue-700 disabled:bg-gray-400"
>
  Add to Cart
</button>

          <div className="mt-5">
            <Link
              to="/products"
              className="text-blue-600 hover:underline"
            >
              ← Continue Shopping
            </Link>
          </div>

        </div>

      </div>

      {/* Customer Reviews */}
      <ProductReviews productId={product.id} />

    </section>
  )
}

export default ProductDetails
