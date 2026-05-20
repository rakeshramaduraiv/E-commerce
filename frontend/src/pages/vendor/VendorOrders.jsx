import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const statusOptions = ['PENDING', 'PROCESSING', 'PACKED', 'SHIPPED', 'DELIVERED']
const statusColors = { PENDING: 'bg-gray-100 text-gray-700', PROCESSING: 'bg-blue-100 text-blue-700', PACKED: 'bg-indigo-100 text-indigo-700', SHIPPED: 'bg-amber-100 text-amber-700', DELIVERED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' }

export default function VendorOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchOrders() }, [])

  const fetchOrders = async () => {
    try { const { data } = await api.get('/api/vendor/orders'); setOrders(data.data?.content || []) }
    catch (e) { console.error(e) }
    setLoading(false)
  }

  const updateStatus = async (id, orderStatus) => {
    try {
      await api.patch(`/api/vendor/orders/${id}/status`, { orderStatus })
      toast.success('Status updated')
      fetchOrders()
    } catch (err) { toast.error('Failed to update') }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Orders</h1>
      {loading ? <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="card animate-pulse h-24" />)}</div> : (
        <div className="space-y-4">
          {orders.length === 0 ? <p className="text-gray-500 text-center py-12">No orders yet</p> :
            orders.map((o) => (
              <div key={o.id} className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">Order #{o.id}</h3>
                    <p className="text-sm text-gray-500">Buyer: {o.buyerName} | Amount: ₹{o.totalAmount}</p>
                    <p className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[o.orderStatus]}`}>{o.orderStatus}</span>
                    {o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'CANCELLED' && (
                      <select className="input text-sm py-1 w-36" value={o.orderStatus}
                        onChange={(e) => updateStatus(o.id, e.target.value)}>
                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    )}
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
