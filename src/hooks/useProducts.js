
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

function useProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true)
        setError(null)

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
          .eq('is_active', true)
          .order('id')

        if (error) {
          throw error
        }

        // Convert database data into ProductCard format
        const formattedProducts = data.map((product) => ({
          ...product,
          image: product.image_url,
          category: product.categories?.name || 'Uncategorized'
        }))

        setProducts(formattedProducts)

      } catch (err) {
        console.error('Product fetching error:', err)
        setError(err.message)

      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  return { products, loading, error }
}

export default useProducts
