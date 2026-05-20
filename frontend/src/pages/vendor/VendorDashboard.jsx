import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../../api/axios'
import {
  HiCube, HiClipboardList, HiCheckCircle, HiCurrencyRupee,
  HiChartBar, HiShoppingCart, HiRefresh, HiExternalLink,
  HiPlusSm, HiTrendingUp, HiBell, HiEye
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

export default function VendorDashboard() {
  const { user } = useSelector(s => s.auth)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/api/vendor/dashboard')
      setStats(data.data)
      setLastUpdated(new Date())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [fetchStats])

  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? 0, icon: HiCube, gradient: 'from-blue-500 to-blue-700', link: '/vendor/products', sub: 'Listed on marketplace' },
    { label: 'Active Quotations', value: stats?.activeQuotations ?? 0, icon: HiClipboardList, gradient: 'from-amber-500 to-orange-600', link: '/vendor/quotations', sub: 'Awaiting response' },
    { label: 'Completed Orders', value: stats?.completedOrders ?? 0, icon: HiCheckCircle, gradient: 'from-green-500 to-emerald-700', link: '/vendor/orders', sub: 'Successfully delivered' },
    { label: 'Monthly Revenue', value: `₹${(stats?.monthlyRevenue || 0).toLocaleString('en-IN')}`, icon: HiCurrencyRupee, gradient: 'from-purple-500 to-indigo-700', sub: 'This month' },
  ]

  const quickActions = [
    { to: '/vendor/products', icon: HiCube, label: 'My Products', desc: 'Manage listings', color: 'text-blue-600 bg-blue-50 hover:bg-blue-100' },
    { to: '/vendor/quotations', icon: HiClipboardList, label: 'Quotations', desc: 'Respond to buyers', color: 'text-amber-600 bg-amber-50 hover:bg-amber-100' },
    { to: '/vendor/orders', icon: HiShoppingCart, label: 'Orders', desc: 'Process & ship', color: 'text-green-600 bg-green-50 hover:bg-green-100' },
    { to: '/vendor/analytics', icon: HiChartBar, label: 'Analytics', desc: 'View performance', color: 'text-purple-600 bg-purple-50 hover:bg-purple-100' },
    { to: '/vendor/notifications', icon: HiBell, label: 'Notifications', desc: 'Updates & alerts', color: 'text-red-500 bg-red-50 hover:bg-red-100' },
    { to: '/products', icon: HiEye, label: 'Marketplace', desc: 'View as buyer', color: 'text-primary-600 bg-primary-50 hover:bg-primary-100' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Vendor Portal — {user?.name?.split(' ')[0]} 🏪
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">
            Manage your products, quotations, and orders
            {lastUpdated && <span className="ml-2 text-xs text-gray-400">• Updated {lastUpdated.toLocaleTimeString()}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchStats} className="p-2 rounded-lg bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition text-gray-500" title="Refresh">
            <HiRefresh className="w-4 h-4" />
          </button>
          <Link to="/vendor/products" className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold rounded-lg shadow transition">
            <HiPlusSm className="w-4 h-4" /> Add Product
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

      {/* Activity Feed */}
      <div className="bg-white rounded-xl shadow-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <HiBell className="text-amber-500" /> Business Alerts
          </h2>
          <Link to="/vendor/notifications" className="text-primary-500 text-xs font-semibold hover:underline">View all</Link>
        </div>
        <div className="space-y-2">
          {stats?.activeQuotations > 0 && (
            <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border-l-4 border-amber-400">
              <HiClipboardList className="text-amber-500 w-5 h-5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{stats.activeQuotations} open quotation request(s)</p>
                <p className="text-xs text-gray-500">Buyers are waiting for your response</p>
              </div>
              <Link to="/vendor/quotations" className="text-xs text-amber-600 font-bold hover:underline shrink-0">Respond →</Link>
            </div>
          )}
          {stats?.totalProducts === 0 && (
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
              <HiCube className="text-blue-500 w-5 h-5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">No products listed yet</p>
                <p className="text-xs text-gray-500">Add your first product to start selling</p>
              </div>
              <Link to="/vendor/products" className="text-xs text-blue-600 font-bold hover:underline shrink-0">Add now →</Link>
            </div>
          )}
          {(!stats?.activeQuotations && stats?.totalProducts > 0) && (
            <div className="text-center py-6 text-flipkart-subtext">
              <div className="text-3xl mb-2">✅</div>
              <p className="font-medium text-sm">All caught up! No pending actions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
