import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import {
  HiChartBar, HiCube, HiClipboardList, HiCheckCircle, HiCurrencyRupee, HiRefresh
} from 'react-icons/hi'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

const COLORS = ['#2874f0', '#26a541', '#ff9f00', '#ff6161', '#8b5cf6', '#06b6d4']

export default function VendorAnalytics() {
  const [stats, setStats] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, productsRes] = await Promise.all([
        api.get('/api/vendor/dashboard'),
        api.get('/api/vendor/products')
      ])
      setStats(statsRes.data.data)
      setProducts(productsRes.data.data?.content || [])
      setLastUpdated(new Date())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 30000)
    return () => clearInterval(interval)
  }, [fetchData])

  // Data processing
  const stockData = products.slice(0, 10).map(p => {
    const pName = p.productName || 'Unknown Product';
    return {
      name: pName.length > 15 ? pName.substring(0, 15) + '...' : pName,
      stock: p.availableStock || 0,
      price: p.finalPrice || p.basePrice || 0
    };
  })

  const categoryData = products.reduce((acc, p) => {
    const cat = p.categoryName || p.category || 'Other'
    const existing = acc.find(a => a.name === cat)
    if (existing) existing.value++
    else acc.push({ name: cat, value: 1 })
    return acc
  }, []).sort((a, b) => b.value - a.value)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 flex items-center gap-2">
            <HiChartBar className="text-primary-500" /> Business Analytics
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">
            Track your performance and inventory
            {lastUpdated && <span className="ml-2 text-xs text-gray-400">• Live updated at {lastUpdated.toLocaleTimeString()}</span>}
          </p>
        </div>
        <button onClick={fetchData} className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition text-gray-500" title="Refresh">
          <HiRefresh className="w-4 h-4" />
        </button>
      </div>

      {/* Overview Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-gray-200 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
              <HiCube className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Products</p>
              <p className="text-2xl font-extrabold text-gray-900">{stats?.totalProducts || 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
              <HiClipboardList className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Active Quotes</p>
              <p className="text-2xl font-extrabold text-gray-900">{stats?.activeQuotations || 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-50 text-green-500 flex items-center justify-center shrink-0">
              <HiCheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Delivered</p>
              <p className="text-2xl font-extrabold text-gray-900">{stats?.completedOrders || 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-card p-5 flex items-center gap-4 border-b-4 border-primary-500">
            <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center shrink-0">
              <HiCurrencyRupee className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Monthly Revenue</p>
              <p className="text-2xl font-extrabold text-primary-600">₹{(stats?.monthlyRevenue || 0).toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Stock Chart */}
        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
            <HiCube className="text-blue-500" /> Top 10 Products by Stock
          </h3>
          {stockData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stockData} margin={{ top: 5, right: 5, left: -20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#878787' }} angle={-45} textAnchor="end" />
                <YAxis tick={{ fontSize: 11, fill: '#878787' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
                  formatter={(value, name) => [value, name === 'stock' ? 'Units in Stock' : name]}
                />
                <Bar dataKey="stock" fill="#2874f0" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-flipkart-subtext">
              <HiCube className="w-12 h-12 text-gray-200 mb-2" />
              <p>No products available to show stock data</p>
            </div>
          )}
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-xl shadow-card p-5">
          <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
            <HiChartBar className="text-amber-500" /> Products by Category
          </h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%" cy="45%"
                  innerRadius={60} outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
                  formatter={(value) => [value, 'Products']}
                />
                <Legend iconType="circle" iconSize={10} verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-flipkart-subtext">
              <HiChartBar className="w-12 h-12 text-gray-200 mb-2" />
              <p>No category data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
