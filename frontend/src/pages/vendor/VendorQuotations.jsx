import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { HiX } from 'react-icons/hi'

export default function VendorQuotations() {
  const [enquiries, setEnquiries] = useState([])
  const [myQuotations, setMyQuotations] = useState([])
  const [tab, setTab] = useState('enquiries')
  const [showModal, setShowModal] = useState(false)
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)
  const [form, setForm] = useState({ quotedPrice: '', deliveryDays: '', gstPercentage: '18', shippingCharge: '0', message: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [eRes, qRes] = await Promise.all([api.get('/api/vendor/enquiries'), api.get('/api/vendor/quotations')])
      setEnquiries(eRes.data.data?.content || [])
      setMyQuotations(qRes.data.data?.content || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const submitQuotation = async (e) => {
    e.preventDefault()
    try {
      await api.post('/api/vendor/quotations', {
        enquiryId: selectedEnquiry.id,
        quotedPrice: parseFloat(form.quotedPrice),
        deliveryDays: parseInt(form.deliveryDays),
        gstPercentage: parseFloat(form.gstPercentage),
        shippingCharge: parseFloat(form.shippingCharge),
        message: form.message
      })
      toast.success('Quotation submitted!')
      setShowModal(false)
      fetchData()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const urgencyColors = { LOW: 'text-gray-500', NORMAL: 'text-blue-500', HIGH: 'text-amber-500', CRITICAL: 'text-red-500' }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Quotations</h1>
      <div className="flex gap-4 mb-6">
        <button onClick={() => setTab('enquiries')} className={`px-4 py-2 rounded-lg font-medium transition ${tab === 'enquiries' ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>Open Enquiries</button>
        <button onClick={() => setTab('my')} className={`px-4 py-2 rounded-lg font-medium transition ${tab === 'my' ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>My Quotations</button>
      </div>

      {loading ? <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="card animate-pulse h-24" />)}</div> : tab === 'enquiries' ? (
        <div className="space-y-4">
          {enquiries.length === 0 ? <p className="text-gray-500 text-center py-12">No open enquiries</p> :
            enquiries.map((e) => (
              <div key={e.id} className="card flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">{e.productName}</h3>
                  <p className="text-sm text-gray-500">Qty: {e.quantity} | Budget: ₹{e.budget || 'N/A'} | {e.location || 'N/A'}</p>
                  <p className={`text-xs font-medium ${urgencyColors[e.urgency]}`}>Urgency: {e.urgency}</p>
                </div>
                <button onClick={() => { setSelectedEnquiry(e); setShowModal(true); setForm({ quotedPrice: '', deliveryDays: '', gstPercentage: '18', shippingCharge: '0', message: '' }) }} className="btn-primary">Quote</button>
              </div>
            ))
          }
        </div>
      ) : (
        <div className="space-y-4">
          {myQuotations.length === 0 ? <p className="text-gray-500 text-center py-12">No quotations submitted</p> :
            myQuotations.map((q) => (
              <div key={q.id} className="card flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">{q.enquiryProductName}</h3>
                  <p className="text-sm text-gray-500">Price: ₹{q.quotedPrice} | Delivery: {q.deliveryDays} days | Total: ₹{q.totalAmount}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${q.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' : q.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{q.status}</span>
              </div>
            ))
          }
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">Submit Quotation</h2>
              <button onClick={() => setShowModal(false)}><HiX className="w-6 h-6 text-gray-400" /></button>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
              <p className="font-medium text-gray-800 dark:text-white">{selectedEnquiry?.productName}</p>
              <p className="text-sm text-gray-500">Qty: {selectedEnquiry?.quantity} | Budget: ₹{selectedEnquiry?.budget || 'N/A'}</p>
            </div>
            <form onSubmit={submitQuotation} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Unit Price (₹) *</label><input type="number" step="0.01" className="input" value={form.quotedPrice} onChange={(e) => setForm({ ...form, quotedPrice: e.target.value })} required /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Delivery Days *</label><input type="number" className="input" value={form.deliveryDays} onChange={(e) => setForm({ ...form, deliveryDays: e.target.value })} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GST %</label><input type="number" step="0.01" className="input" value={form.gstPercentage} onChange={(e) => setForm({ ...form, gstPercentage: e.target.value })} /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Shipping (₹)</label><input type="number" className="input" value={form.shippingCharge} onChange={(e) => setForm({ ...form, shippingCharge: e.target.value })} /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label><textarea className="input h-20 resize-none" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Additional notes..." /></div>
              <button type="submit" className="btn-primary w-full py-3">Submit Quotation</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
