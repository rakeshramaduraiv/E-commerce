import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import {
  HiUsers, HiSearch, HiRefresh, HiCheck, HiBan,
  HiCheckCircle, HiXCircle, HiFilter, HiBadgeCheck
} from 'react-icons/hi'

const ROLE_CONFIG = {
  ROLE_ADMIN:  { label: 'Admin',  bg: 'bg-purple-100', text: 'text-purple-700' },
  ROLE_VENDOR: { label: 'Vendor', bg: 'bg-blue-100',   text: 'text-blue-700'   },
  ROLE_BUYER:  { label: 'Buyer',  bg: 'bg-green-100',  text: 'text-green-700'  },
}

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [actionLoading, setActionLoading] = useState({})

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/api/admin/users')
      setUsers(data.data?.content || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchUsers()
    const interval = setInterval(fetchUsers, 30000)
    return () => clearInterval(interval)
  }, [fetchUsers])

  const withLoading = async (key, fn) => {
    setActionLoading(p => ({ ...p, [key]: true }))
    try { await fn() } finally { setActionLoading(p => ({ ...p, [key]: false })) }
  }

  const approveVendor = (id) => withLoading(`approve-${id}`, async () => {
    await api.patch(`/api/admin/users/${id}/approve`)
    toast.success('Vendor approved ✓')
    fetchUsers()
  })

  const toggleStatus = (id) => withLoading(`toggle-${id}`, async () => {
    await api.patch(`/api/admin/users/${id}/toggle`)
    toast.success('Status updated')
    fetchUsers()
  })

  const filtered = users.filter(u => {
    const matchSearch = !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.companyName?.toLowerCase().includes(search.toLowerCase())
    const matchRole = filterRole === 'ALL' || u.role === filterRole
    const matchStatus = filterStatus === 'ALL' ||
      (filterStatus === 'ACTIVE' && u.isActive) ||
      (filterStatus === 'BLOCKED' && !u.isActive) ||
      (filterStatus === 'PENDING' && u.role === 'ROLE_VENDOR' && !u.isApproved)
    return matchSearch && matchRole && matchStatus
  })

  const pendingCount = users.filter(u => u.role === 'ROLE_VENDOR' && !u.isApproved).length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 flex items-center gap-2">
            <HiUsers className="text-primary-500" /> User Management
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">
            {users.length} total users • Auto-refreshes every 30s
          </p>
        </div>
        <button onClick={fetchUsers} className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition text-gray-500" title="Refresh">
          <HiRefresh className="w-4 h-4" />
        </button>
      </div>

      {/* Pending Alert */}
      {pendingCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <HiBadgeCheck className="text-amber-500 w-5 h-5 shrink-0" />
          <p className="text-amber-800 text-sm font-medium flex-1">
            <strong>{pendingCount}</strong> vendor(s) awaiting approval
          </p>
          <button onClick={() => setFilterStatus('PENDING')} className="text-amber-700 text-xs font-bold border border-amber-300 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition">
            Show pending
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-48 border border-gray-200 rounded-lg px-3 py-2">
          <HiSearch className="text-gray-400 w-4 h-4 shrink-0" />
          <input className="flex-1 text-sm outline-none" placeholder="Search by name, email, or company..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} className="text-gray-400 text-xs font-semibold hover:text-gray-600">✕</button>}
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          <HiFilter className="text-gray-400 w-4 h-4" />
          {['ALL', 'ROLE_BUYER', 'ROLE_VENDOR', 'ROLE_ADMIN'].map(r => (
            <button key={r} onClick={() => setFilterRole(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filterRole === r ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {r === 'ALL' ? 'All Roles' : ROLE_CONFIG[r]?.label || r}
            </button>
          ))}
          <span className="text-gray-300 mx-1">|</span>
          {['ALL', 'ACTIVE', 'BLOCKED', 'PENDING'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filterStatus === s ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s === 'ALL' ? 'All Status' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-card p-4 space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-9 h-9 bg-gray-200 rounded-full shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
              <div className="w-20 h-6 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3.5 px-4 text-xs font-bold text-flipkart-subtext uppercase tracking-wider">User</th>
                  <th className="text-left py-3.5 px-4 text-xs font-bold text-flipkart-subtext uppercase tracking-wider">Role</th>
                  <th className="text-left py-3.5 px-4 text-xs font-bold text-flipkart-subtext uppercase tracking-wider hidden md:table-cell">Company</th>
                  <th className="text-left py-3.5 px-4 text-xs font-bold text-flipkart-subtext uppercase tracking-wider">Status</th>
                  <th className="text-left py-3.5 px-4 text-xs font-bold text-flipkart-subtext uppercase tracking-wider hidden md:table-cell">Joined</th>
                  <th className="text-left py-3.5 px-4 text-xs font-bold text-flipkart-subtext uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-flipkart-subtext">No users match the current filters</td></tr>
                ) : filtered.map(u => {
                  const rc = ROLE_CONFIG[u.role] || { label: u.role, bg: 'bg-gray-100', text: 'text-gray-700' }
                  return (
                    <tr key={u.id} className="hover:bg-gray-50 transition">
                      {/* User Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0 ${rc.bg.replace('bg-', 'bg-').replace('100', '500')}`}
                            style={{ background: u.role === 'ROLE_ADMIN' ? '#8b5cf6' : u.role === 'ROLE_VENDOR' ? '#2874f0' : '#26a541' }}>
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-800 truncate">{u.name}</p>
                            <p className="text-xs text-flipkart-subtext truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      {/* Role */}
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${rc.bg} ${rc.text}`}>{rc.label}</span>
                        {u.role === 'ROLE_VENDOR' && u.isApproved && (
                          <span className="ml-1.5 inline-flex items-center gap-0.5 text-xs text-green-600 font-semibold">
                            <HiBadgeCheck className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                        {u.role === 'ROLE_VENDOR' && !u.isApproved && (
                          <span className="ml-1.5 text-xs text-amber-600 font-semibold">⏳ Pending</span>
                        )}
                      </td>
                      {/* Company */}
                      <td className="py-3.5 px-4 text-gray-600 hidden md:table-cell">
                        {u.companyName || <span className="text-gray-300">—</span>}
                      </td>
                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {u.isActive ? <HiCheckCircle className="w-3.5 h-3.5" /> : <HiXCircle className="w-3.5 h-3.5" />}
                          {u.isActive ? 'Active' : 'Blocked'}
                        </span>
                      </td>
                      {/* Joined */}
                      <td className="py-3.5 px-4 text-flipkart-subtext text-xs hidden md:table-cell">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </td>
                      {/* Actions */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          {u.role === 'ROLE_VENDOR' && !u.isApproved && (
                            <button
                              onClick={() => approveVendor(u.id)}
                              disabled={actionLoading[`approve-${u.id}`]}
                              className="flex items-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-bold rounded-lg transition disabled:opacity-60"
                              title="Approve Vendor"
                            >
                              {actionLoading[`approve-${u.id}`]
                                ? <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                : <><HiCheck className="w-3.5 h-3.5" /> Approve</>
                              }
                            </button>
                          )}
                          {u.role !== 'ROLE_ADMIN' && (
                            <button
                              onClick={() => toggleStatus(u.id)}
                              disabled={actionLoading[`toggle-${u.id}`]}
                              className={`flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg transition disabled:opacity-60 ${u.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                              title={u.isActive ? 'Block User' : 'Unblock User'}
                            >
                              {actionLoading[`toggle-${u.id}`]
                                ? <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                : <>{u.isActive ? <><HiBan className="w-3.5 h-3.5" /> Block</> : <><HiCheckCircle className="w-3.5 h-3.5" /> Unblock</>}</>
                              }
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-flipkart-subtext">
            Showing {filtered.length} of {users.length} users
          </div>
        </div>
      )}
    </div>
  )
}
