import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import {
  HiShoppingCart, HiSearch, HiRefresh, HiFilter,
  HiCheckCircle, HiClock, HiTruck, HiXCircle, HiDownload
} from 'react-icons/hi'

const STATUS_CONFIG = {
  PENDING:    { bg: 'bg-gray-100',   text: 'text-gray-700',   dot: 'bg-gray-400'   },
  PROCESSING: { bg: 'bg-blue-100',   text: 'text-blue-700',   dot: 'bg-blue-500'   },
  PACKED:     { bg: 'bg-indigo-100', text: 'text-indigo-700', dot: 'bg-indigo-500' },
  SHIPPED:    { bg: 'bg-amber-100',  text: 'text-amber-700',  dot: 'bg-amber-500'  },
  DELIVERED:  { bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-500'  },
  CANCELLED:  { bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-400'    },
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [page, setPage] = useState(0)

  const fetchOrders = useCallback(async () => {
    try {
      const { data } = await api.get('/api/admin/orders', { params: { page, size: 20 } })
      setOrders(data.data?.content || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [page])

  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 5000)
    return () => clearInterval(interval)
  }, [fetchOrders])

  const filtered = orders.filter(o => {
    const matchSearch = !search ||
      `#${o.id} ${o.buyerName} ${o.vendorName}`.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'ALL' || o.orderStatus === filterStatus
    return matchSearch && matchStatus
  })

  const totalRevenue = filtered.reduce((s, o) => s + (parseFloat(o.totalAmount) || 0), 0)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 flex items-center gap-2">
            <HiShoppingCart className="text-primary-500" /> All Orders
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">
            {orders.length} orders • Auto-refreshes every 30s
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchOrders} className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition text-gray-500" title="Refresh">
            <HiRefresh className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(STATUS_CONFIG).map(([status, cfg]) => {
          const count = orders.filter(o => o.orderStatus === status).length
          return (
            <button key={status} onClick={() => setFilterStatus(filterStatus === status ? 'ALL' : status)}
              className={`text-left p-3 rounded-xl border-2 transition ${filterStatus === status ? 'border-primary-500 bg-primary-50' : 'border-gray-100 bg-white hover:border-gray-300'} shadow-sm`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">{status}</span>
              </div>
              <p className="text-2xl font-extrabold text-gray-800">{count}</p>
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-48 border border-gray-200 rounded-lg px-3 py-2">
          <HiSearch className="text-gray-400 w-4 h-4 shrink-0" />
          <input className="flex-1 text-sm outline-none" placeholder="Search by order ID, buyer or vendor..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="text-gray-400 text-xs font-semibold hover:text-gray-600">✕</button>}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <HiFilter className="text-gray-400 w-4 h-4" />
          {['ALL', ...Object.keys(STATUS_CONFIG)].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filterStatus === s ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s === 'ALL' ? 'All' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Revenue Badge */}
      {filtered.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
          <HiCheckCircle className="text-green-500 w-4 h-4 shrink-0" />
          <span>Showing <strong>{filtered.length}</strong> orders — Total value: <strong>₹{totalRevenue.toLocaleString('en-IN')}</strong></span>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-card p-4 space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="flex-1 h-4 bg-gray-200 rounded" />
              <div className="w-24 h-4 bg-gray-200 rounded" />
              <div className="w-24 h-4 bg-gray-200 rounded" />
              <div className="w-16 h-4 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Order ID', 'Buyer', 'Vendor', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left py-3.5 px-4 text-xs font-bold text-flipkart-subtext uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-flipkart-subtext">
                    <HiShoppingCart className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                    No orders match the current filters
                  </td></tr>
                ) : filtered.map(o => {
                  const cfg = STATUS_CONFIG[o.orderStatus] || STATUS_CONFIG.PENDING
                  return (
                    <tr key={o.id} className="hover:bg-gray-50 transition">
                      <td className="py-3.5 px-4 font-bold text-primary-600">#{o.id}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-gray-800">{o.buyerName}</p>
                        <p className="text-xs text-flipkart-subtext">{o.buyerEmail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-gray-700">{o.vendorName}</td>
                      <td className="py-3.5 px-4 font-bold text-gray-900">₹{Number(o.totalAmount).toLocaleString('en-IN')}</td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cfg.bg} ${cfg.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-flipkart-subtext text-xs">
                        {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-flipkart-subtext">
            Showing {filtered.length} of {orders.length} orders
          </div>
        </div>
      )}
    </div>
  )
}
