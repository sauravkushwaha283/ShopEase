import AdminSupport from './pages/AdminSupport'
import Support from './pages/Support'
import Notifications from './pages/Notifications'
import ManageAdmins from './pages/ManageAdmins'
import Wishlist from './pages/Wishlist'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import AdminRoute from './components/AdminRoute'
import AdminDashboard from './pages/AdminDashboard'
import OrderDetails from './pages/OrderDetails'
import MyOrders from './pages/MyOrders'
import OrderSuccess from './pages/OrderSuccess'
import Checkout from './pages/Checkout'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AdminReviews from './pages/AdminReviews'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import Addresses from './pages/Addresses'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Login from './pages/Login'
import Account from './pages/Account'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-gray-50">

            <Navbar />

            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/account" element={<Account />} />
              </Route>
              <Route element={<ProtectedRoute />}>
  <Route path="/account" element={<Account />} />
  <Route path="/checkout" element={<Checkout />} />
</Route>
                <Route
  path="/order-success/:orderId"
  element={<OrderSuccess />}
/>
                <Route path="/my-orders" element={<MyOrders />} />
                <Route
  path="/order-details/:orderId"
  element={<OrderDetails />}
/>
                  <Route element={<AdminRoute />}>
  <Route path="/admin" element={<AdminDashboard />} />
</Route>
                  <Route path="/admin/orders" element={<AdminOrders />} />
                  <Route path="/admin/products" element={<AdminProducts />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/admin/reviews" element={<AdminReviews />} />
                  <Route path="/addresses" element={<Addresses />} />
                  <Route path="/admin/manage-admins" element={<ManageAdmins />} />
                  <Route path="/notifications"element={<Notifications />}/>
                  <Route path="/support" element={<Support />} />
                  <Route path="/admin/support" element={<AdminSupport />}/>

            </Routes>

          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
