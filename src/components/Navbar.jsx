import NotificationBell from './NotificationBell'
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { supabase } from '../lib/supabaseClient'
import {
  Search,
  ShoppingCart,
  UserRound,
  Menu,
  X,
  Heart,
  Package,
  LayoutDashboard,
  ChevronDown,
  LogOut,
  Home,
  ShoppingBag,
  ShieldCheck,
  Headset
} from 'lucide-react'

function Navbar() {
  const [searchText, setSearchText] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  const { cartCount } = useCart()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let active = true

    async function checkAdmin() {
      setIsAdmin(false)
      if (!user) return

      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle()

      if (active) {
        setIsAdmin(!error && data?.role === 'admin')
      }
    }

    checkAdmin()

    return () => {
      active = false
    }
  }, [user])

  const handleSearch = (event) => {
    event.preventDefault()
    const query = searchText.trim()
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : '/products')
    setMenuOpen(false)
  }

  const handleLogout = async () => {
    try {
      await signOut()
      setMenuOpen(false)
      navigate('/login')
    } catch (error) {
      console.error('Logout error:', error.message)
      alert('Logout failed. Please try again.')
    }
  }

  const closeMenu = () => setMenuOpen(false)

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-orange-50 text-orange-600'
        : 'text-slate-600 hover:bg-slate-50 hover:text-orange-600'
    }`

  const mobileLinkClass =
    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-orange-50 hover:text-orange-600'

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main navigation row */}
        <div className="flex min-h-[76px] items-center gap-4 lg:gap-7">
          {/* Brand */}
          <Link
            to="/"
            onClick={closeMenu}
            className="shrink-0 text-[26px] font-extrabold tracking-tight text-slate-900 sm:text-3xl"
            aria-label="ShopEase home"
          >
            ShopEase<span className="text-orange-500">.</span>
          </Link>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            className="hidden min-w-0 max-w-xl flex-1 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-orange-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-100 md:flex"
          >
            <Search size={19} className="shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search products, brands and more..."
              className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              aria-label="Search products"
            />
            <button
              type="submit"
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              Search
            </button>
          </form>

          {/* Desktop quick links */}
          <div className="ml-auto hidden items-center gap-1 lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              <Home size={17} />
              <span>Home</span>
            </NavLink>

            <NavLink to="/products" className={navLinkClass}>
              <ShoppingBag size={17} />
              <span>Shop</span>
            </NavLink>

            <NavLink to="/wishlist" className={navLinkClass}>
              <Heart size={17} />
              <span>Wishlist</span>
            </NavLink>
            {user && (
  <NavLink to="/support" className={navLinkClass}>
    <Headset size={17} />
    <span>Customer Support</span>
  </NavLink>
)}
            

            {isAdmin && (
              <div className="group relative">
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-orange-50 text-orange-600'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-orange-600'
                    }`
                  }
                >
                  <ShieldCheck size={17} />
                  Admin
                  <ChevronDown size={15} />
                </NavLink>

                <div className="invisible absolute right-0 top-full z-50 mt-2 w-56 translate-y-2 rounded-xl border border-slate-100 bg-white p-2 opacity-0 shadow-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <Link
                    to="/admin"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>
                  <Link
                    to="/admin/products"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                  >
                    <ShoppingBag size={17} />
                    Manage Products
                  </Link>
                  <Link
                    to="/admin/orders"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                  >
                    <Package size={17} />
                    Manage Orders
                  </Link>
                  <Link
                    to="/admin/reviews"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                  >
                    <Heart size={17} />
                    Manage Reviews
                  </Link>
                  <Link
                    to="/admin/manage-admins"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-600"
                  >
                    <ShieldCheck size={17} />
                    Manage Admins
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Account, cart and mobile menu */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {user && (
              <NavLink
                to="/my-orders"
                className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-orange-600 xl:inline-flex"
              >
                <Package size={18} />
                My Orders
              </NavLink>
            )}

            {user ? (
              <Link
                to="/account"
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600 sm:inline-flex"
                aria-label="My Account"
                title="My Account"
              >
                <UserRound size={19} />
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-600 sm:inline-flex"
              >
                <UserRound size={18} />
                Login
              </Link>
            )}
            {user && <NotificationBell />}

            <Link
              to="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-orange-100 hover:text-orange-600"
              aria-label={`Shopping cart, ${cartCount} items`}
              title="Shopping Cart"
            >
              <ShoppingCart size={20} />
              <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-orange-500 px-1 text-[10px] font-bold leading-none text-white">
                {cartCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600 lg:hidden"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {/* Secondary desktop navigation */}
        <div className="hidden items-center justify-between border-t border-slate-100 py-2 lg:flex">
          <div className="flex items-center gap-1">
            <NavLink to="/about" className={navLinkClass}>
              About ShopEase
            </NavLink>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
            Easy shopping · Secure checkout · COD available
          </div>
        </div>

        {/* Mobile and tablet menu */}
        {menuOpen && (
          <div className="border-t border-slate-100 pb-5 pt-4 lg:hidden">
            <form
              onSubmit={handleSearch}
              className="mb-4 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-100"
            >
              <Search size={18} className="text-slate-400" />
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search products..."
                className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                aria-label="Search products"
              />
              <button
                type="submit"
                className="text-sm font-semibold text-orange-600"
              >
                Search
              </button>
            </form>

            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              <Link to="/" onClick={closeMenu} className={mobileLinkClass}>
                <Home size={19} />
                Home
              </Link>
              <Link to="/products" onClick={closeMenu} className={mobileLinkClass}>
                <ShoppingBag size={19} />
                Shop Products
              </Link>
              <Link to="/wishlist" onClick={closeMenu} className={mobileLinkClass}>
                <Heart size={19} />
                My Wishlist
              </Link>
              <Link to="/about" onClick={closeMenu} className={mobileLinkClass}>
                <ShieldCheck size={19} />
                About ShopEase
              </Link>
              {user && (
  <Link
    to="/support"
    onClick={closeMenu}
    className={mobileLinkClass}
  >
    <Headset size={19} />
    Customer Support
  </Link>
)}

              {user && (
                <>
                  <Link to="/my-orders" onClick={closeMenu} className={mobileLinkClass}>
                    <Package size={19} />
                    My Orders
                  </Link>
                  <Link to="/account" onClick={closeMenu} className={mobileLinkClass}>
                    <UserRound size={19} />
                    My Account
                  </Link>
                </>
              )}

              {isAdmin && (
                <>
                  <div className="col-span-full mt-3 border-t border-slate-100 px-4 pb-1 pt-4 text-xs font-bold uppercase tracking-wider text-orange-600">
                    Admin Panel
                  </div>
                  <Link to="/admin" onClick={closeMenu} className={mobileLinkClass}>
                    <LayoutDashboard size={19} />
                    Dashboard
                  </Link>
                  <Link to="/admin/products" onClick={closeMenu} className={mobileLinkClass}>
                    <ShoppingBag size={19} />
                    Manage Products
                  </Link>
                  <Link to="/admin/orders" onClick={closeMenu} className={mobileLinkClass}>
                    <Package size={19} />
                    Manage Orders
                  </Link>
                  <Link to="/admin/reviews" onClick={closeMenu} className={mobileLinkClass}>
                    <Heart size={19} />
                    Manage Reviews
                  </Link>
                  <Link to="/admin/manage-admins" onClick={closeMenu} className={mobileLinkClass}>
                    <ShieldCheck size={19} />
                    Manage Admins
                  </Link>
                </>
              )}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={19} />
                  Logout
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                >
                  <UserRound size={19} />
                  Login / Sign Up
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}

export default Navbar
