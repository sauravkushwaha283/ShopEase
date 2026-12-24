import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const CHART_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#9333ea', '#ef4444']

function AdminDashboard() {
  const [stats, setStats] = useState({
    total_products: 0,
    total_orders: 0,
    total_customers: 0,
    total_revenue: 0
  })

  const [analytics, setAnalytics] = useState({
    monthly_sales: [],
    best_selling_products: []
  })

  const [reviewStats, setReviewStats] = useState({
    total_reviews: 0,
    average_rating: 0
  })

  const [recentOrders, setRecentOrders] = useState([])
  const [recentReviews, setRecentReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true)
      setError('')

      try {
        // Dashboard statistics
        const { data: statsData, error: statsError } =
          await supabase.rpc('admin_dashboard_stats')

        if (statsError) throw statsError
        setStats(statsData)

        // Review statistics
        const { data: reviews, error: reviewError } = await supabase
          .from('product_reviews')
          .select('rating')

        if (reviewError) throw reviewError

        const totalReviews = reviews.length
        const averageRating = totalReviews > 0
          ? reviews.reduce((total, item) => total + item.rating, 0) / totalReviews
          : 0

        setReviewStats({
          total_reviews: totalReviews,
          average_rating: averageRating
        })

        // Analytics statistics
        const { data: analyticsData, error: analyticsError } =
          await supabase.rpc('admin_analytics_stats')

        if (analyticsError) throw analyticsError

        setAnalytics(analyticsData || {
          monthly_sales: [],
          best_selling_products: []
        })

        // Recent orders
        const { data: orders, error: ordersError } =
          await supabase.rpc('admin_get_all_orders')

        if (ordersError) throw ordersError
        setRecentOrders((orders || []).slice(0, 5))

        // Recent reviews
        const { data: latestReviews, error: latestReviewError } =
          await supabase
            .from('product_reviews')
            .select(`
              id,
              rating,
              review,
              created_at,
              products (
                name
              )
            `)
            .order('created_at', { ascending: false })
            .limit(5)

        if (latestReviewError) throw latestReviewError
        setRecentReviews(latestReviews || [])
      } catch (err) {
        console.error('Dashboard error:', err.message)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const monthlySalesData = (analytics.monthly_sales || []).map((item) => ({
    month: item.month
      ? new Date(item.month).toLocaleDateString('en-IN', {
          month: 'short',
          year: '2-digit'
        })
      : 'N/A',
    revenue: Number(item.revenue || 0),
    orders: Number(item.orders || 0)
  }))

  const bestSellingData = (analytics.best_selling_products || []).map((item) => ({
    name: item.product_name || 'Product',
    quantity: Number(item.quantity_sold || 0)
  }))

  const cards = [
    { title: 'Total Products', value: stats.total_products, icon: '📦' },
    { title: 'Total Orders', value: stats.total_orders, icon: '🛒' },
    { title: 'Total Customers', value: stats.total_customers, icon: '👥' },
    {
      title: 'Order Revenue',
      value: `₹${Number(stats.total_revenue).toLocaleString('en-IN')}`,
      icon: '💰'
    },
    { title: 'Total Reviews', value: reviewStats.total_reviews, icon: '⭐' },
    {
      title: 'Average Store Rating',
      value: `${reviewStats.average_rating.toFixed(1)} / 5`,
      icon: '🌟'
    }
  ]

  function getStatusStyle(status) {
    const styles = {
      placed: 'bg-blue-100 text-blue-700',
      processing: 'bg-yellow-100 text-yellow-700',
      shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    }

    return styles[status?.toLowerCase()] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-2 text-3xl font-bold">Admin Dashboard</h1>
        <p className="mb-8 text-gray-500">
          Welcome to ShopEase Admin Panel.
        </p>

        {loading ? (
          <p className="text-gray-600">Loading dashboard...</p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-4 text-red-600">
            Dashboard error: {error}
          </p>
        ) : (
          <>
            {/* Statistics cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 text-3xl">{card.icon}</div>
                  <p className="text-gray-500">{card.title}</p>
                  <h2 className="mt-2 text-2xl font-bold">{card.value}</h2>
                </div>
              ))}
            </div>

            {/* Analytics charts */}
            <section className="mt-12">
              <h2 className="mb-6 text-2xl font-bold text-gray-800">
                Store Analytics
              </h2>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                  <h3 className="mb-5 text-lg font-semibold">
                    Monthly Order Revenue
                  </h3>

                  {monthlySalesData.length === 0 ? (
                    <p className="py-16 text-center text-gray-500">
                      No monthly sales data available yet.
                    </p>
                  ) : (
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={monthlySalesData}
                          margin={{ top: 10, right: 10, left: 5, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis
                            tickFormatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                          />
                          <Tooltip
                            formatter={(value, name) => [
                              name === 'revenue'
                                ? `₹${Number(value).toLocaleString('en-IN')}`
                                : value,
                              name === 'revenue' ? 'Order Revenue' : 'Orders'
                            ]}
                          />
                          <Legend />
                          <Bar
                            dataKey="revenue"
                            name="Order Revenue"
                            fill="#2563eb"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border bg-white p-5 shadow-sm">
                  <h3 className="mb-5 text-lg font-semibold">
                    Best Selling Products
                  </h3>

                  {bestSellingData.length === 0 ? (
                    <p className="py-16 text-center text-gray-500">
                      No product sales data available yet.
                    </p>
                  ) : (
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={bestSellingData}
                            dataKey="quantity"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={90}
                            label={({ name, quantity }) => `${name}: ${quantity}`}
                          >
                            {bestSellingData.map((entry, index) => (
                              <Cell
                                key={`${entry.name}-${index}`}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Recent activity */}
            <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Recent Orders</h2>
                  <Link
                    to="/admin/orders"
                    className="text-sm font-semibold text-blue-600 hover:underline"
                  >
                    View All →
                  </Link>
                </div>

                {recentOrders.length === 0 ? (
                  <p className="py-6 text-center text-gray-500">
                    No orders available.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 last:border-0"
                      >
                        <div>
                          <p className="font-semibold text-gray-800">
                            Order #{order.id}
                          </p>
                          <p className="mt-1 text-sm text-gray-500">
                            {new Date(order.created_at).toLocaleDateString('en-IN')}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold text-gray-900">
                            ₹{Number(order.total_amount).toLocaleString('en-IN')}
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <h2 className="text-xl font-bold">Recent Reviews</h2>
                  <Link
                    to="/admin/reviews"
                    className="text-sm font-semibold text-blue-600 hover:underline"
                  >
                    View All →
                  </Link>
                </div>

                {recentReviews.length === 0 ? (
                  <p className="py-6 text-center text-gray-500">
                    No reviews available.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {recentReviews.map((item) => (
                      <div
                        key={item.id}
                        className="border-b pb-4 last:border-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-gray-800">
                            {item.products?.name || 'Product'}
                          </p>
                          <span className="text-sm text-yellow-500">
                            {'★'.repeat(item.rating)}
                            <span className="text-gray-300">
                              {'★'.repeat(5 - item.rating)}
                            </span>
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-gray-600">
                          {item.review}
                        </p>
                        <p className="mt-2 text-xs text-gray-400">
                          {new Date(item.created_at).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Admin management links */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/admin/products"
            className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div className="mb-3 text-3xl">📦</div>
            <h2 className="text-xl font-bold">Products Management</h2>
            <p className="mt-2 text-gray-500">
              Add, edit and delete products.
            </p>
            <span className="mt-4 inline-block font-semibold text-blue-600">
              Manage Products →
            </span>
          </Link>

          <Link
            to="/admin/orders"
            className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div className="mb-3 text-3xl">🛒</div>
            <h2 className="text-xl font-bold">Orders Management</h2>
            <p className="mt-2 text-gray-500">
              View orders and update order status.
            </p>
            <span className="mt-4 inline-block font-semibold text-blue-600">
              Manage Orders →
            </span>
          </Link>

          <Link
            to="/admin/reviews"
            className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div className="mb-3 text-3xl">⭐</div>
            <h2 className="text-xl font-bold">Reviews Management</h2>
            <p className="mt-2 text-gray-500">
              View and manage customer product reviews.
            </p>
            <span className="mt-4 inline-block font-semibold text-blue-600">
              Manage Reviews →
            </span>
          </Link>

          <Link
            to="/admin/manage-admins"
            className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div className="mb-3 text-3xl">👑</div>
            <h2 className="text-xl font-bold">Manage Admins</h2>
            <p className="mt-2 text-gray-500">
              Promote customers to admins and manage admin roles.
            </p>
            <span className="mt-4 inline-block font-semibold text-blue-600">
              Manage Admins →
            </span>
          </Link>
          <Link
  to="/admin/support"
  className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md"
>
  <div className="mb-3 text-3xl">🎧</div>

  <h2 className="text-xl font-bold">
    Customer Support
  </h2>

  <p className="mt-2 text-gray-500">
    View support tickets and reply to customers.
  </p>

  <span className="mt-4 inline-block font-semibold text-blue-600">
    Manage Support →
  </span>
</Link>
          
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
