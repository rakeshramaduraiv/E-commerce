import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../../api/axios'
import {
  HiClipboardList, HiShoppingCart, HiCheckCircle, HiCurrencyRupee,
  HiHeart, HiCube, HiRefresh, HiExternalLink, HiTrendingUp, HiBell
} from 'react-icons/hi'

function StatCard({ label, value, icon: Icon, gradient, sub, link }) {
  const inner = (
    <div className={`relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br ${gradient} shadow-md hover:shadow-lg transition-shadow`}>
      <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
      <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-white/10 rounded-full" />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <Icon className="w-5 h-5 text-white" />
          </div>
          {link && <HiExternalLink className="w-4 h-4 text-white/60" />}
        </div>
        <p className="text-white/80 text-xs font-medium uppercase tracking-wide">{label}</p>
        <p className="text-3xl font-extrabold mt-0.5">{value ?? '—'}</p>
        {sub && <p className="text-white/70 text-xs mt-1">{sub}</p>}
      </div>
    </div>
  )
  return link ? <Link to={link}>{inner}</Link> : inner
}

export default function BuyerDashboard() {
  const { user } = useSelector(s => s.auth)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/api/buyer/dashboard')
      setStats(data.data)
      setLastUpdated(new Date())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  // Real-time: poll every 30 seconds
  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [fetchStats])

  const cards = [
    { label: 'Total Enquiries', value: stats?.totalEnquiries ?? 0, icon: HiClipboardList, gradient: 'from-blue-500 to-blue-700', link: '/buyer/enquiries', sub: 'All procurement requests' },
    { label: 'Active Orders', value: stats?.activeOrders ?? 0, icon: HiShoppingCart, gradient: 'from-amber-500 to-orange-600', link: '/buyer/orders', sub: 'In progress' },
    { label: 'Completed Orders', value: stats?.completedOrders ?? 0, icon: HiCheckCircle, gradient: 'from-green-500 to-emerald-700', link: '/buyer/orders', sub: 'Successfully delivered' },
    { label: 'Total Spending', value: `₹${(stats?.totalSpending || 0).toLocaleString('en-IN')}`, icon: HiCurrencyRupee, gradient: 'from-purple-500 to-indigo-700', sub: 'Lifetime value' },
  ]

  const quickActions = [
    { to: '/buyer/enquiries/new', icon: HiClipboardList, label: 'New Enquiry', desc: 'Post a procurement requirement', color: 'text-blue-600 bg-blue-50 hover:bg-blue-100' },
    { to: '/buyer/cart', icon: HiShoppingCart, label: 'My Cart', desc: 'View & checkout items', color: 'text-amber-600 bg-amber-50 hover:bg-amber-100' },
    { to: '/buyer/wishlist', icon: HiHeart, label: 'Wishlist', desc: 'Products you saved', color: 'text-red-500 bg-red-50 hover:bg-red-100' },
    { to: '/buyer/enquiries', icon: HiCube, label: 'My Enquiries', desc: 'Track your requests', color: 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100' },
    { to: '/buyer/orders', icon: HiTrendingUp, label: 'My Orders', desc: 'Track deliveries', color: 'text-green-600 bg-green-50 hover:bg-green-100' },
    { to: '/products', icon: HiExternalLink, label: 'Browse Products', desc: 'Explore marketplace', color: 'text-primary-600 bg-primary-50 hover:bg-primary-100' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">
            Here's what's happening with your account
            {lastUpdated && <span className="ml-2 text-xs text-gray-400">• Updated {lastUpdated.toLocaleTimeString()}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchStats} className="p-2 rounded-lg bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition text-gray-500" title="Refresh">
            <HiRefresh className="w-4 h-4" />
          </button>
          <Link to="/buyer/enquiries/new" className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold rounded-lg shadow transition">
            <HiClipboardList className="w-4 h-4" /> New Enquiry
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((c, i) => <StatCard key={i} {...c} />)}
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-card p-5">
        <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
          <HiTrendingUp className="text-primary-500" /> Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {quickActions.map(a => (
            <Link key={a.to} to={a.to}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl text-center transition ${a.color}`}>
              <a.icon className="w-6 h-6" />
              <div>
                <p className="text-sm font-bold leading-tight">{a.label}</p>
                <p className="text-xs opacity-70 mt-0.5 hidden md:block">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity placeholder */}
      <div className="bg-white rounded-xl shadow-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <HiBell className="text-amber-500" /> Recent Activity
          </h2>
          <Link to="/buyer/notifications" className="text-primary-500 text-xs font-semibold hover:underline">View all</Link>
        </div>
        {stats?.totalEnquiries === 0 && stats?.activeOrders === 0 ? (
          <div className="text-center py-8 text-flipkart-subtext">
            <div className="text-4xl mb-2">🛒</div>
            <p className="font-medium">No activity yet</p>
            <p className="text-sm mt-1">Start by browsing products or posting an enquiry</p>
            <Link to="/products" className="inline-block mt-3 px-5 py-2 bg-primary-500 text-white text-sm font-bold rounded-lg hover:bg-primary-600 transition">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {stats?.activeOrders > 0 && (
              <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
                <HiShoppingCart className="text-amber-500 w-5 h-5 shrink-0" />
                <p className="text-sm text-gray-700">You have <strong>{stats.activeOrders}</strong> active order(s) in progress</p>
                <Link to="/buyer/orders" className="ml-auto text-xs text-primary-500 font-bold hover:underline shrink-0">Track →</Link>
              </div>
            )}
            {stats?.totalEnquiries > 0 && (
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <HiClipboardList className="text-blue-500 w-5 h-5 shrink-0" />
                <p className="text-sm text-gray-700"><strong>{stats.totalEnquiries}</strong> enquiry(ies) posted — check for vendor quotes</p>
                <Link to="/buyer/enquiries" className="ml-auto text-xs text-primary-500 font-bold hover:underline shrink-0">View →</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
