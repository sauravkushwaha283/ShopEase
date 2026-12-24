
import { useMemo, useState, useEffect } from 'react'
import ProductCard from '../components/ProductCard'
import useProducts from '../hooks/useProducts'
import { useSearchParams } from 'react-router-dom'

function Products() {
  const { products, loading, error } = useProducts()
  const [searchParams, setSearchParams] = useSearchParams()

  const searchTerm = searchParams.get('search') || ''
  const categoryFromUrl = searchParams.get('category') || 'All'

  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortBy, setSortBy] = useState('default')

  // URL category change hone par dropdown update karo
  useEffect(() => {
    setSelectedCategory(categoryFromUrl)
  }, [categoryFromUrl])

  const categories = [
    'All',
    ...new Set(products.map((product) => product.category).filter(Boolean))
  ]

  const filteredProducts = useMemo(() => {
    let result = [...products]

    // Search filter
    const search = searchTerm.toLowerCase().trim()

    if (search) {
      result = result.filter((product) =>
        product.name?.toLowerCase().includes(search) ||
        product.description?.toLowerCase().includes(search)
      )
    }

    // Category filter
    if (selectedCategory !== 'All') {
      result = result.filter(
        (product) =>
          product.category?.toLowerCase() === selectedCategory.toLowerCase()
      )
    }

    // Minimum price
    if (minPrice !== '') {
      result = result.filter(
        (product) => Number(product.price) >= Number(minPrice)
      )
    }

    // Maximum price
    if (maxPrice !== '') {
      result = result.filter(
        (product) => Number(product.price) <= Number(maxPrice)
      )
    }

    // Sorting
    if (sortBy === 'low-to-high') {
      result.sort((a, b) => Number(a.price) - Number(b.price))
    } else if (sortBy === 'high-to-low') {
      result.sort((a, b) => Number(b.price) - Number(a.price))
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name))
    }

    return result
  }, [
    products,
    searchTerm,
    selectedCategory,
    minPrice,
    maxPrice,
    sortBy
  ])

  function handleSearch(value) {
    const params = new URLSearchParams(searchParams)

    if (value) {
      params.set('search', value)
    } else {
      params.delete('search')
    }

    setSearchParams(params)
  }

  function handleCategoryChange(value) {
    setSelectedCategory(value)

    const params = new URLSearchParams(searchParams)

    if (value === 'All') {
      params.delete('category')
    } else {
      params.set('category', value)
    }

    setSearchParams(params)
  }

  function resetFilters() {
    setSelectedCategory('All')
    setMinPrice('')
    setMaxPrice('')
    setSortBy('default')
    setSearchParams({})
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">

      <h1 className="text-3xl font-bold text-gray-900">
        All Products
      </h1>

      <p className="mt-2 text-gray-500">
        Explore our latest collection.
      </p>

      {/* Search */}
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search products..."
        className="mt-6 w-full max-w-md rounded-lg border p-3 outline-none focus:border-blue-500"
      />

      {/* Filters */}
      <div className="mt-8 rounded-xl border bg-white p-5 shadow-sm">

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {/* Category */}
          <div>
            <label className="mb-2 block font-semibold">
              Category
            </label>

            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Minimum Price */}
          <div>
            <label className="mb-2 block font-semibold">
              Minimum Price (₹)
            </label>

            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min price"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Maximum Price */}
          <div>
            <label className="mb-2 block font-semibold">
              Maximum Price (₹)
            </label>

            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max price"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* Sorting */}
          <div>
            <label className="mb-2 block font-semibold">
              Sort By
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              <option value="default">Default</option>
              <option value="low-to-high">Price: Low to High</option>
              <option value="high-to-low">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

        </div>

        <button
          onClick={resetFilters}
          className="mt-5 rounded-lg bg-gray-100 px-5 py-2 font-medium hover:bg-gray-200"
        >
          Clear All Filters
        </button>

      </div>

      {/* Results */}
      <div className="mt-8">

        <p className="mb-4 text-gray-500">
          Showing {filteredProducts.length} product(s)
        </p>

        {loading && (
          <p className="py-10 text-center">
            Loading products...
          </p>
        )}

        {error && (
          <p className="py-10 text-center text-red-600">
            Error: {error}
          </p>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <p className="py-10 text-center text-gray-500">
            No products found.
          </p>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}

      </div>

    </section>
  )
}

export default Products
