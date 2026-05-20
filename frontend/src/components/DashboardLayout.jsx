import { useState } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../store/authSlice'
import {
  HiHome, HiClipboardList, HiShoppingCart, HiCube,
  HiChartBar, HiUsers, HiBell, HiLogout, HiMenu,
  HiX, HiHeart, HiSearch, HiChevronDown
} from 'react-icons/hi'

const navItems = {
  ROLE_BUYER: [
    { path: '/buyer', icon: HiHome, label: 'Dashboard' },
    { path: '/buyer/cart', icon: HiShoppingCart, label: 'My Cart' },
    { path: '/buyer/wishlist', icon: HiHeart, label: 'Wishlist' },
    { path: '/buyer/enquiries', icon: HiClipboardList, label: 'Enquiries' },
    { path: '/buyer/orders', icon: HiCube, label: 'My Orders' },
    { path: '/buyer/notifications', icon: HiBell, label: 'Notifications' },
  ],
  ROLE_VENDOR: [
    { path: '/vendor', icon: HiHome, label: 'Dashboard' },
    { path: '/vendor/products', icon: HiCube, label: 'My Products' },
    { path: '/vendor/quotations', icon: HiClipboardList, label: 'Quotations' },
    { path: '/vendor/orders', icon: HiShoppingCart, label: 'Orders' },
    { path: '/vendor/analytics', icon: HiChartBar, label: 'Analytics' },
    { path: '/vendor/notifications', icon: HiBell, label: 'Notifications' },
  ],
  ROLE_ADMIN: [
    { path: '/admin', icon: HiHome, label: 'Dashboard' },
    { path: '/admin/users', icon: HiUsers, label: 'Users' },
    { path: '/admin/orders', icon: HiShoppingCart, label: 'Orders' },
    { path: '/admin/notifications', icon: HiBell, label: 'Notifications' },
  ]
}

const roleColors = {
  ROLE_BUYER: 'bg-green-500',
  ROLE_VENDOR: 'bg-blue-500',
  ROLE_ADMIN: 'bg-purple-500',
}

const roleLabels = {
  ROLE_BUYER: 'Buyer',
  ROLE_VENDOR: 'Vendor',
  ROLE_ADMIN: 'Admin',
}

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const items = navItems[user?.role] || []
  const roleColor = roleColors[user?.role] || 'bg-gray-500'
  const roleLabel = roleLabels[user?.role] || 'User'

  const handleLogout = () => { dispatch(logout()); navigate('/login') }

  return (
    <div className="flex h-screen bg-flipkart-bg overflow-hidden">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-60 bg-white border-r border-gray-200 flex flex-col
        transform transition-transform duration-200
        lg:translate-x-0 lg:static lg:z-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-primary-500">
          <Link to="/" className="text-white font-extrabold text-lg italic">
            Nectar<span className="text-yellow-400">Agrow</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white hover:text-yellow-300">
            <HiX className="w-5 h-5" />
          </button>
        </div>

        {/* User Info */}
        <div className="px-4 py-4 border-b border-gray-100 bg-blue-50">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${roleColor} rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0`}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-800 text-sm truncate">{user?.name}</p>
              <span className={`text-xs text-white font-semibold px-2 py-0.5 rounded-full ${roleColor}`}>
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-3">
          <p className="text-xs font-bold text-flipkart-subtext uppercase tracking-widest px-3 mb-2">Menu</p>
          {items.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/buyer' || item.path === '/vendor' || item.path === '/admin'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-all mb-0.5 ${
                  isActive
                    ? 'bg-primary-50 text-primary-600 font-semibold border-l-4 border-primary-500'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                }`
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout — always visible at bottom */}
        <div className="p-3 border-t border-gray-100 bg-white shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded text-sm font-semibold text-red-500 hover:bg-red-50 transition-all"
          >
            <HiLogout className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-primary-500 shadow-navbar px-4 py-3 flex items-center justify-between gap-4 shrink-0">
          {/* Hamburger */}
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-white">
            <HiMenu className="w-6 h-6" />
          </button>

          {/* Search */}
          <div className="flex-1 max-w-md hidden sm:block">
            <form onSubmit={(e) => { e.preventDefault(); const q = e.target.q.value; if (q) navigate(`/products?search=${encodeURIComponent(q)}`) }} className="flex rounded overflow-hidden">
              <input
                name="q"
                className="flex-1 px-4 py-2 text-sm outline-none text-gray-800"
                placeholder="Search products, orders..."
              />
              <button type="submit" className="bg-flipkart-yellow px-4 flex items-center justify-center hover:bg-yellow-500 transition">
                <HiSearch className="w-4 h-4 text-white" />
              </button>
            </form>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3 ml-auto relative">
            <Link to="/" className="text-white text-xs font-medium hover:text-yellow-300 transition hidden md:block">
              ← Back to Store
            </Link>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-3 py-2 rounded transition"
            >
              <div className={`w-7 h-7 ${roleColor} rounded-full flex items-center justify-center font-bold text-sm border-2 border-white`}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm font-semibold hidden sm:block">{user?.name?.split(' ')[0]}</span>
              <HiChevronDown className={`w-4 h-4 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded shadow-card-hover border border-gray-100 z-50 py-2">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="font-semibold text-gray-800 text-sm">{user?.name}</p>
                  <p className="text-xs text-flipkart-subtext truncate">{user?.email}</p>
                </div>
                <Link to="/" onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition">
                  🏠 Back to Store
                </Link>
                <button onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition w-full text-left">
                  <HiLogout className="w-4 h-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-5">
          <Outlet />
        </main>
      </div>

      {/* Sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
