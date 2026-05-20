import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import {
  HiBell, HiCheckCircle, HiShoppingCart, HiClipboardList,
  HiInformationCircle, HiExclamation, HiRefresh, HiMailOpen
} from 'react-icons/hi'

const typeConfig = {
  ORDER: { icon: HiShoppingCart, color: 'text-amber-500', bg: 'bg-amber-50' },
  ENQUIRY: { icon: HiClipboardList, color: 'text-blue-500', bg: 'bg-blue-50' },
  QUOTATION: { icon: HiCheckCircle, color: 'text-green-500', bg: 'bg-green-50' },
  ALERT: { icon: HiExclamation, color: 'text-red-500', bg: 'bg-red-50' },
  INFO: { icon: HiInformationCircle, color: 'text-purple-500', bg: 'bg-purple-50' },
  DEFAULT: { icon: HiBell, color: 'text-primary-500', bg: 'bg-primary-50' },
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await api.get('/api/notifications')
      setNotifications(data.data?.content || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 5000)
    return () => clearInterval(interval)
  }, [fetchNotifications])

  const markAllRead = async () => {
    try {
      await api.post('/api/notifications/mark-read')
      toast.success('All notifications marked as read')
      fetchNotifications()
    } catch (e) { toast.error('Failed to mark as read') }
  }

  const unreadCount = notifications.filter(n => !n.isRead).length
  const filtered = filter === 'unread' ? notifications.filter(n => !n.isRead) : notifications

  return (
    <div className="space-y-4 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 flex items-center gap-2">
            <HiBell className="text-primary-500" /> Notifications
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
            )}
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">Auto-refreshes every 20 seconds</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchNotifications} className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition text-gray-500">
            <HiRefresh className="w-4 h-4" />
          </button>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-1.5 px-3 py-2 bg-primary-500 text-white text-sm font-bold rounded-lg hover:bg-primary-600 transition shadow">
              <HiMailOpen className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[{ key: 'all', label: `All (${notifications.length})` }, { key: 'unread', label: `Unread (${unreadCount})` }].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${filter === f.key ? 'bg-primary-500 text-white shadow' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Notification List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-4 flex gap-3 animate-pulse shadow-card">
              <div className="w-10 h-10 bg-gray-200 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl shadow-card text-center py-16">
          <HiBell className="w-14 h-14 text-gray-200 mx-auto mb-3" />
          <p className="font-semibold text-gray-600">No {filter === 'unread' ? 'unread ' : ''}notifications</p>
          <p className="text-flipkart-subtext text-sm mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(n => {
            const cfg = typeConfig[n.type] || typeConfig.DEFAULT
            const Icon = cfg.icon
            return (
              <div key={n.id}
                className={`bg-white rounded-xl shadow-card p-4 flex gap-3 transition hover:shadow-card-hover ${!n.isRead ? 'border-l-4 border-primary-500' : ''}`}>
                <div className={`w-10 h-10 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-semibold ${!n.isRead ? 'text-gray-900' : 'text-gray-700'}`}>{n.title}</p>
                    <span className="text-xs text-flipkart-subtext shrink-0">{timeAgo(n.createdAt)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{n.message}</p>
                  {!n.isRead && (
                    <span className="inline-block mt-1.5 text-xs text-primary-500 font-semibold">● New</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
