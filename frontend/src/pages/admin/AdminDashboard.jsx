import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import {
  HiUsers, HiShoppingCart, HiCurrencyRupee, HiClipboardList,
  HiUserGroup, HiTruck, HiRefresh, HiExternalLink, HiChartBar,
  HiCheckCircle, HiClock, HiXCircle, HiEye, HiBadgeCheck
} from 'react-icons/hi'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, Area, AreaChart
} from 'recharts'

const COLORS = ['#2874f0', '#26a541', '#ff9f00', '#ff6161', '#8b5cf6', '#06b6d4']

function StatCard({ label, value, icon: Icon, gradient, sub, change }) {
  return (
    <div className={`relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br ${gradient} shadow-md`}>
      <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
      <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-white/10 rounded-full" />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <Icon className="w-5 h-5 text-white" />
          </div>
          {change !== undefined && (
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${change >= 0 ? 'bg-green-400/30' : 'bg-red-400/30'}`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
            </span>
          )}
        </div>
        <p className="text-white/80 text-xs font-medium uppercase tracking-wide">{label}</p>
        <p className="text-3xl font-extrabold mt-0.5">{value ?? '—'}</p>
        {sub && <p className="text-white/70 text-xs mt-1">{sub}</p>}
      </div>
    </div>
  )
}

const statusColors = {
  PENDING: { bg: 'bg-gray-100', text: 'text-gray-700', icon: HiClock },
  PROCESSING: { bg: 'bg-blue-100', text: 'text-blue-700', icon: HiRefresh },
  PACKED: { bg: 'bg-indigo-100', text: 'text-indigo-700', icon: HiCheckCircle },
  SHIPPED: { bg: 'bg-amber-100', text: 'text-amber-700', icon: HiTruck },
  DELIVERED: { bg: 'bg-green-100', text: 'text-green-700', icon: HiCheckCircle },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-700', icon: HiXCircle },
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [activeChart, setActiveChart] = useState('overview')

  const fetchAll = useCallback(async () => {
    try {
      const [statsRes, ordersRes, usersRes] = await Promise.all([
        api.get('/api/admin/dashboard'),
        api.get('/api/admin/orders'),
        api.get('/api/admin/users'),
      ])
      setStats(statsRes.data.data)
      setOrders(ordersRes.data.data?.content || [])
      setUsers(usersRes.data.data?.content || [])
      setLastUpdated(new Date())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  // Real-time: poll every 30 seconds
  useEffect(() => {
    fetchAll()
    const interval = setInterval(fetchAll, 30000)
    return () => clearInterval(interval)
  }, [fetchAll])

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers, icon: HiUsers, gradient: 'from-blue-500 to-blue-700', sub: 'Registered accounts' },
    { label: 'Verified Vendors', value: stats?.totalVendors, icon: HiBadgeCheck, gradient: 'from-emerald-500 to-green-700', sub: 'Active sellers' },
    { label: 'Buyers', value: stats?.totalBuyers, icon: HiUserGroup, gradient: 'from-cyan-500 to-teal-700', sub: 'Registered buyers' },
    { label: 'Total Orders', value: stats?.totalOrders, icon: HiShoppingCart, gradient: 'from-amber-500 to-orange-600', sub: 'All time' },
    { label: 'Active Enquiries', value: stats?.activeEnquiries, icon: HiClipboardList, gradient: 'from-pink-500 to-rose-600', sub: 'Open requests' },
    { label: 'Total Revenue', value: `₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`, icon: HiCurrencyRupee, gradient: 'from-purple-500 to-indigo-700', sub: 'Platform revenue' },
  ]

  // Charts data
  const overviewChart = [
    { name: 'Users', value: stats?.totalUsers || 0, fill: '#2874f0' },
    { name: 'Vendors', value: stats?.totalVendors || 0, fill: '#26a541' },
    { name: 'Buyers', value: stats?.totalBuyers || 0, fill: '#06b6d4' },
    { name: 'Orders', value: stats?.totalOrders || 0, fill: '#ff9f00' },
    { name: 'Enquiries', value: stats?.activeEnquiries || 0, fill: '#ff6161' },
  ]

  const orderStatusData = Object.entries(
    orders.reduce((acc, o) => { acc[o.orderStatus] = (acc[o.orderStatus] || 0) + 1; return acc }, {})
  ).map(([name, value]) => ({ name, value }))

  const userRoleData = [
    { name: 'Buyers', value: stats?.totalBuyers || 0 },
    { name: 'Vendors', value: stats?.totalVendors || 0 },
    { name: 'Admins', value: Math.max(0, (stats?.totalUsers || 0) - (stats?.totalBuyers || 0) - (stats?.totalVendors || 0)) },
  ].filter(d => d.value > 0)

  // Recent orders (last 5)
  const recentOrders = orders.slice(0, 5)

  // Pending vendor approvals
  const pendingVendors = users.filter(u => u.role === 'ROLE_VENDOR' && !u.isApproved)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 flex items-center gap-2">
            <HiChartBar className="text-primary-500" /> Admin Dashboard
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">
            Platform-wide analytics and management
            {lastUpdated && (
              <span className="ml-2 text-xs text-gray-400">
                • Live — updated at {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAll}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-600 text-sm font-medium rounded-lg shadow-sm hover:bg-gray-50 transition">
            <HiRefresh className="w-4 h-4" /> Refresh
          </button>
          <Link to="/admin/users" className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white text-sm font-bold rounded-lg shadow hover:bg-primary-600 transition">
            <HiUsers className="w-4 h-4" /> Manage Users
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl animate-pulse p-5 relative overflow-hidden">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/20 rounded-full" />
              <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-white/20 rounded-full" />
              <div className="w-10 h-10 bg-gray-300/50 rounded-lg mb-4" />
              <div className="w-20 h-3 bg-gray-300/50 rounded mb-2" />
              <div className="w-16 h-6 bg-gray-300/50 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cards.map((c, i) => <StatCard key={i} {...c} />)}
        </div>
      )}

      {/* Alerts */}
      {pendingVendors.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
          <HiClock className="text-amber-500 w-5 h-5 shrink-0" />
          <p className="text-amber-800 text-sm font-medium flex-1">
            <strong>{pendingVendors.length}</strong> vendor(s) pending approval — review and approve to enable them to sell
          </p>
          <Link to="/admin/users" className="text-amber-600 font-bold text-sm hover:underline shrink-0">Review →</Link>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Main Chart */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">Platform Overview</h3>
            <div className="flex gap-1">
              {['overview', 'orders'].map(tab => (
                <button key={tab} onClick={() => setActiveChart(tab)}
                  className={`px-3 py-1 rounded text-xs font-semibold capitalize transition ${activeChart === tab ? 'bg-primary-500 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            {activeChart === 'overview' ? (
              <AreaChart data={overviewChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2874f0" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2874f0" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#878787' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#878787' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }} />
                <Area type="monotone" dataKey="value" stroke="#2874f0" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            ) : (
              <BarChart data={orderStatusData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#878787' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#878787' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }} />
                <Bar dataKey="value" fill="#ff9f00" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="font-bold text-gray-800 mb-4">User Distribution</h3>
          {userRoleData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={userRoleData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {userRoleData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }} />
                <Legend iconSize={10} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-flipkart-subtext text-sm">No user data</div>
          )}
        </div>
      </div>

      {/* Recent Orders + Quick Links */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Recent Orders */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <HiShoppingCart className="text-amber-500" /> Recent Orders
            </h3>
            <Link to="/admin/orders" className="text-primary-500 text-xs font-bold hover:underline flex items-center gap-1">
              View All <HiExternalLink className="w-3 h-3" />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="text-center py-8 text-flipkart-subtext">
              <HiShoppingCart className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentOrders.map(o => {
                const s = statusColors[o.orderStatus] || { bg: 'bg-gray-100', text: 'text-gray-700', icon: HiClock }
                const StatusIcon = s.icon
                return (
                  <div key={o.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
                    <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                      <StatusIcon className={`w-4 h-4 ${s.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800">Order #{o.id}</p>
                      <p className="text-xs text-flipkart-subtext truncate">{o.buyerName} → {o.vendorName}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-gray-800">₹{o.totalAmount}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${s.bg} ${s.text}`}>{o.orderStatus}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <HiChartBar className="text-primary-500" /> Admin Tools
          </h3>
          <div className="space-y-2">
            {[
              { to: '/admin/users', icon: HiUsers, label: 'User Management', sub: 'Approve, block users', color: 'text-blue-600 bg-blue-50' },
              { to: '/admin/orders', icon: HiShoppingCart, label: 'All Orders', sub: 'Monitor transactions', color: 'text-amber-600 bg-amber-50' },
              { to: '/admin/notifications', icon: HiClipboardList, label: 'Notifications', sub: 'System alerts', color: 'text-purple-600 bg-purple-50' },
              { to: '/products', icon: HiEye, label: 'View Marketplace', sub: 'See buyer experience', color: 'text-green-600 bg-green-50' },
            ].map(item => (
              <Link key={item.to} to={item.to}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition group">
                <div className={`w-9 h-9 rounded-lg ${item.color} flex items-center justify-center shrink-0`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800 group-hover:text-primary-600 transition">{item.label}</p>
                  <p className="text-xs text-flipkart-subtext">{item.sub}</p>
                </div>
                <HiExternalLink className="w-4 h-4 text-gray-300 group-hover:text-primary-400 transition ml-auto" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
