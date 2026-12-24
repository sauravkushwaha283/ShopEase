
import { Link, useNavigate } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import useProducts from '../hooks/useProducts'

function Home() {
  const { products, loading, error } = useProducts()
  const navigate = useNavigate()

  const categories = [
    {
      name: 'Electronics',
      icon: '🎧',
      description: 'Latest gadgets and technology',
    },
    {
      name: 'Fashion',
      icon: '👕',
      description: 'Upgrade your everyday style',
    },
    {
      name: 'Shoes',
      icon: '👟',
      description: 'Comfort meets fashion',
    },
    {
      name: 'Accessories',
      icon: '🎒',
      description: 'Complete your perfect look',
    },
  ]

  const featuredProducts = products.slice(0, 4)

  return (
    <div className="bg-white">

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-100 px-4 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">

          <div>
            <span className="inline-block rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              Welcome to ShopEase
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-gray-900 md:text-6xl">
              Discover Your
              <span className="text-blue-600"> Style </span>
              Today
            </h1>

            <p className="mt-5 max-w-lg text-lg leading-relaxed text-gray-600">
              Find amazing products at the best prices.
              Shop your favourite items anytime, anywhere.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/products"
                className="rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white shadow-md transition hover:bg-blue-700"
              >
                Shop Now →
              </Link>

              <a
                href="#categories"
                className="rounded-lg border border-gray-300 bg-white px-8 py-3 font-semibold text-gray-800 transition hover:bg-gray-50"
              >
                Explore Categories
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-8">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Quality</h3>
                <p className="text-sm text-gray-500">Products</p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900">Great</h3>
                <p className="text-sm text-gray-500">Prices</p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900">Easy</h3>
                <p className="text-sm text-gray-500">Shopping</p>
              </div>
            </div>
          </div>

          <div>
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
              alt="ShopEase shopping collection"
              className="h-80 w-full rounded-2xl object-cover shadow-xl md:h-[450px]"
            />
          </div>

        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-16">

        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Shop by Category
          </h2>

          <p className="mt-2 text-gray-500">
            Explore our popular categories
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">

          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() =>
                navigate(`/products?category=${encodeURIComponent(category.name)}`)
              }
              className="rounded-xl border border-gray-200 bg-white p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
            >
              <span className="text-4xl">{category.icon}</span>

              <h3 className="mt-4 font-bold text-gray-800">
                {category.name}
              </h3>

              <p className="mt-2 text-xs text-gray-500">
                {category.description}
              </p>

              <p className="mt-3 text-sm font-semibold text-blue-600">
                Explore Now →
              </p>
            </button>
          ))}

        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-16">

        <div className="mx-auto max-w-7xl px-4">

          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                Featured Products
              </h2>

              <p className="mt-2 text-gray-500">
                Discover products selected for you
              </p>
            </div>

            <Link
              to="/products"
              className="font-semibold text-blue-600 hover:text-blue-800"
            >
              View All Products →
            </Link>
          </div>

          {loading && (
            <p className="py-10 text-center text-gray-500">
              Loading products...
            </p>
          )}

          {error && (
            <p className="py-10 text-center text-red-600">
              Error: {error}
            </p>
          )}

          {!loading && !error && products.length === 0 && (
            <p className="py-10 text-center text-gray-500">
              No products available.
            </p>
          )}

          {!loading && !error && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}

        </div>
      </section>

      {/* Offer Section */}
      <section className="mx-auto max-w-7xl px-4 py-16">

        <div className="rounded-2xl bg-linear-to-r from-blue-600 to-indigo-700 px-6 py-14 text-center text-white shadow-lg md:px-16">

          <p className="font-semibold tracking-widest text-blue-100">
            SPECIAL SHOPPING OFFER
          </p>

          <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">
            Amazing Deals Are Waiting!
          </h2>

          <p className="mt-4 text-blue-100">
            Explore our collection and find your favourite products.
          </p>

          <Link
            to="/products"
            className="mt-8 inline-block rounded-lg bg-white px-8 py-3 font-bold text-blue-700 transition hover:bg-gray-100"
          >
            Start Shopping →
          </Link>

        </div>
      </section>

    </div>
  )
}

export default Home
