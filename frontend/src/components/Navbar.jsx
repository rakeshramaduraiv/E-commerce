import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../store/authSlice'
import api from '../api/axios'
import {
  HiSearch, HiShoppingCart, HiHeart, HiUser, HiCube,
  HiChevronDown, HiBell, HiGift, HiTrendingUp, HiChatAlt2,
  HiDownload, HiOutlineTrendingUp, HiBriefcase
} from 'react-icons/hi'

export default function Navbar() {
  const { user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [cartCount, setCartCount] = useState(0)

  // Dropdown states
  const [showProfile, setShowProfile] = useState(false)
  const [showMore, setShowMore] = useState(false)

  const dashPath = user ? `/${user.role.replace('ROLE_', '').toLowerCase()}` : null

  useEffect(() => {
    if (user && user.role === 'ROLE_BUYER') {
      api.get('/api/buyer/cart/count')
        .then(res => setCartCount(res.data.data || 0))
        .catch(() => {})
    }
  }, [user])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`)
    } else {
      navigate('/products')
    }
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <nav className="fk-navbar relative z-50">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-6">
        
        {/* Logo */}
        <Link to="/" className="text-white font-extrabold text-xl italic shrink-0">
          Nectar<span className="text-yellow-400">Agrow</span>
          <p className="text-[10px] text-gray-200 hover:underline italic flex items-center gap-0.5 mt-0.5">
            Explore <span className="text-yellow-400 font-bold">Plus</span> <span className="text-yellow-400">✦</span>
          </p>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-2xl">
          <form onSubmit={handleSearch} className="flex bg-white rounded-sm overflow-hidden shadow-sm h-9">
            <input
              type="text"
              className="flex-1 px-4 text-sm outline-none text-gray-800 placeholder-gray-500"
              placeholder="Search for products, brands and more"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="px-4 flex items-center justify-center bg-white">
              <HiSearch className="w-5 h-5 text-primary-500" />
            </button>
          </form>
        </div>

        {/* Right Nav Items */}
        <div className="flex items-center gap-6 shrink-0">
          
          {/* Profile Dropdown */}
          <div 
            className="relative group"
            onMouseEnter={() => setShowProfile(true)}
            onMouseLeave={() => setShowProfile(false)}
          >
            {user ? (
              <Link to={dashPath} className="flex items-center gap-1.5 text-white font-medium hover:text-white transition cursor-pointer py-2">
                <span className="w-6 h-6 rounded-full bg-white text-primary-500 font-bold text-xs flex items-center justify-center shrink-0">
                  {user.name?.[0]?.toUpperCase()}
                </span>
                <span className="text-sm">{user.name?.split(' ')[0]}</span>
              </Link>
            ) : (
              <Link to="/login" className="px-10 py-1.5 bg-white text-primary-500 font-medium text-sm rounded-sm hover:bg-gray-50 transition shadow-sm">
                Login
              </Link>
            )}

            {/* Profile Menu Dropdown */}
            <div className={`absolute top-full -left-1/2 w-64 bg-white shadow-card-hover rounded-b-sm border-t border-gray-100 transition-all duration-200 origin-top ${showProfile ? 'opacity-100 scale-y-100 visible' : 'opacity-0 scale-y-0 invisible'}`}>
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-l border-t border-transparent z-[-1]"></div>
              
              {!user && (
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <span className="text-sm font-semibold text-gray-800">New customer?</span>
                  <Link to="/register" className="text-sm font-bold text-primary-500 hover:underline">Sign Up</Link>
                </div>
              )}

              <div className="py-2">
                <Link to={user ? dashPath : '/login'} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 hover:text-primary-500 transition group">
                  <HiUser className="text-primary-500 w-4 h-4" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-500">My Profile</span>
                </Link>
                
                <Link to={user && user.role !== 'ROLE_VENDOR' ? '/buyer/orders' : '/vendor/orders'} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 hover:text-primary-500 transition group">
                  <HiCube className="text-primary-500 w-4 h-4" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-500">Orders</span>
                </Link>

                <Link to={user ? '/buyer/wishlist' : '/login'} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 hover:text-primary-500 transition group">
                  <HiHeart className="text-primary-500 w-4 h-4" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-500">Wishlist</span>
                </Link>

                <div className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 hover:text-primary-500 transition cursor-pointer group border-b border-gray-100">
                  <HiGift className="text-primary-500 w-4 h-4" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-500">Rewards & Coupons</span>
                </div>

                {user && (
                  <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-gray-50 text-red-500 transition group text-left">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z"/></svg>
                    <span className="text-sm font-medium">Logout</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Become a Seller */}
          <Link to="/register" className="text-white font-medium text-sm hover:text-gray-100 transition py-2 whitespace-nowrap">
            Become a Seller
          </Link>

          {/* More Dropdown */}
          <div 
            className="relative group"
            onMouseEnter={() => setShowMore(true)}
            onMouseLeave={() => setShowMore(false)}
          >
            <div className="flex items-center gap-1 text-white font-medium text-sm hover:text-gray-100 transition cursor-pointer py-2">
              More <HiChevronDown className={`w-4 h-4 transition-transform duration-200 ${showMore ? 'rotate-180' : ''}`} />
            </div>

            <div className={`absolute top-full -left-1/2 w-60 bg-white shadow-card-hover rounded-b-sm border-t border-gray-100 transition-all duration-200 origin-top ${showMore ? 'opacity-100 scale-y-100 visible' : 'opacity-0 scale-y-0 invisible'}`}>
               <div className="py-2">
                <div className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 hover:text-primary-500 transition cursor-pointer group border-b border-gray-100">
                  <HiBell className="text-primary-500 w-4 h-4" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-500">Notification Preferences</span>
                </div>
                <div className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 hover:text-primary-500 transition cursor-pointer group border-b border-gray-100">
                  <HiChatAlt2 className="text-primary-500 w-4 h-4" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-500">24x7 Customer Care</span>
                </div>
                <div className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 hover:text-primary-500 transition cursor-pointer group border-b border-gray-100">
                  <HiOutlineTrendingUp className="text-primary-500 w-4 h-4" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-500">Advertise</span>
                </div>
                <div className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 hover:text-primary-500 transition cursor-pointer group">
                  <HiDownload className="text-primary-500 w-4 h-4" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-500">Download App</span>
                </div>
               </div>
            </div>
          </div>

          {/* Cart */}
          <Link to={user ? '/buyer/cart' : '/login'} className="flex items-center gap-2 text-white font-medium text-sm hover:text-gray-100 transition py-2 relative group">
            <div className="relative">
              <HiShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-yellow-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </div>
            Cart
          </Link>

        </div>
      </div>
    </nav>
  )
}
