import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import {
  HiShoppingCart, HiCheckCircle, HiClock, HiRefresh,
  HiTruck, HiXCircle, HiSearch, HiFilter
} from 'react-icons/hi'

const STATUS_CONFIG = {
  PENDING:    { label: 'Pending',    bg: 'bg-gray-100',   text: 'text-gray-700',   icon: HiClock,         bar: 'bg-gray-400',   step: 0 },
  PROCESSING: { label: 'Processing', bg: 'bg-blue-100',   text: 'text-blue-700',   icon: HiRefresh,       bar: 'bg-blue-500',   step: 1 },
  PACKED:     { label: 'Packed',     bg: 'bg-indigo-100', text: 'text-indigo-700', icon: HiCheckCircle,   bar: 'bg-indigo-500', step: 2 },
  SHIPPED:    { label: 'Shipped',    bg: 'bg-amber-100',  text: 'text-amber-700',  icon: HiTruck,         bar: 'bg-amber-500',  step: 3 },
  DELIVERED:  { label: 'Delivered',  bg: 'bg-green-100',  text: 'text-green-700',  icon: HiCheckCircle,   bar: 'bg-green-500',  step: 4 },
  CANCELLED:  { label: 'Cancelled',  bg: 'bg-red-100',    text: 'text-red-700',    icon: HiXCircle,       bar: 'bg-red-400',    step: -1 },
}
const STEPS = ['PENDING', 'PROCESSING', 'PACKED', 'SHIPPED', 'DELIVERED']

export default function BuyerOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')

  const fetchOrders = useCallback(async () => {
    try {
      const { data } = await api.get('/api/buyer/orders')
      setOrders(data.data?.content || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 5000)
    return () => clearInterval(interval)
  }, [fetchOrders])

  const filtered = orders.filter(o => {
    const matchSearch = search === '' || `#${o.id} ${o.vendorName}`.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'ALL' || o.orderStatus === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 flex items-center gap-2">
            <HiShoppingCart className="text-primary-500" /> My Orders
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">{orders.length} order(s) • Auto-refreshes every 30s</p>
        </div>
        <button onClick={fetchOrders} className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition text-gray-500" title="Refresh">
          <HiRefresh className="w-4 h-4" />
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-48 border border-gray-200 rounded-lg px-3 py-2">
          <HiSearch className="text-gray-400 w-4 h-4 shrink-0" />
          <input className="flex-1 text-sm outline-none" placeholder="Search by order ID or vendor..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          <HiFilter className="text-gray-400 w-4 h-4" />
          {['ALL', ...Object.keys(STATUS_CONFIG)].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filterStatus === s ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s === 'ALL' ? 'All' : STATUS_CONFIG[s]?.label || s}
            </button>
          ))}
        </div>
      </div>

      {/* Orders */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-card p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-full mb-2" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl shadow-card text-center py-16">
          <HiShoppingCart className="w-14 h-14 text-gray-200 mx-auto mb-3" />
          <p className="font-semibold text-gray-600">No orders found</p>
          <p className="text-flipkart-subtext text-sm mt-1">
            {search || filterStatus !== 'ALL' ? 'Try adjusting your filters' : "You haven't placed any orders yet"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(o => {
            const cfg = STATUS_CONFIG[o.orderStatus] || STATUS_CONFIG.PENDING
            const StatusIcon = cfg.icon
            const stepIdx = STEPS.indexOf(o.orderStatus)
            return (
              <div key={o.id} className="bg-white rounded-xl shadow-card p-5 hover:shadow-card-hover transition-shadow">
                {/* Order Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-800 text-base">Order #{o.id}</h3>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${cfg.bg} ${cfg.text}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-flipkart-subtext mt-1">
                      Sold by <span className="font-semibold text-gray-700">{o.vendorName}</span>
                      {' · '}{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-extrabold text-gray-900">₹{Number(o.totalAmount).toLocaleString('en-IN')}</p>
                    {o.trackingId && <p className="text-xs text-primary-500 font-medium mt-0.5">Track: {o.trackingId}</p>}
                  </div>
                </div>

                {/* Progress Bar (not for cancelled) */}
                {o.orderStatus !== 'CANCELLED' && (
                  <div className="mb-3">
                    <div className="flex items-center gap-0.5">
                      {STEPS.map((step, i) => {
                        const done = i <= stepIdx
                        const sCfg = STATUS_CONFIG[step]
                        return (
                          <div key={step} className="flex-1 flex flex-col items-center gap-1">
                            <div className={`w-full h-1.5 rounded-full transition-all ${done ? cfg.bar : 'bg-gray-200'}`} />
                            <span className={`text-[10px] font-medium hidden sm:block ${done ? cfg.text : 'text-gray-400'}`}>
                              {sCfg.label}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {o.orderStatus === 'CANCELLED' && (
                  <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg">
                    <HiXCircle className="text-red-500 w-4 h-4" />
                    <p className="text-red-600 text-xs font-medium">This order was cancelled</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
