import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { HiStar, HiCheck } from 'react-icons/hi'

export default function VendorComparison() {
  const { id } = useParams()
  const [quotations, setQuotations] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get(`/api/quotations/enquiry/${id}`),
      api.get(`/api/recommendations/${id}`)
    ]).then(([qRes, rRes]) => {
      setQuotations(qRes.data.data || [])
      setRecommendations(rRes.data.data || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [id])

  const acceptQuotation = async (qId) => {
    try {
      await api.post(`/api/buyer/quotations/${qId}/accept`)
      toast.success('Quotation accepted! Order created.')
      setQuotations(quotations.map(q => ({ ...q, status: q.id === qId ? 'ACCEPTED' : 'REJECTED' })))
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="card animate-pulse h-32" />)}</div>

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Compare Quotations</h1>

      {recommendations.length > 0 && (
        <div className="card mb-6 border-l-4 border-l-primary-500">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-3">🤖 AI Vendor Recommendations</h2>
          <div className="grid md:grid-cols-3 gap-3">
            {recommendations.slice(0, 3).map((r, i) => (
              <div key={i} className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <p className="font-medium text-gray-800 dark:text-white">{r.companyName || r.vendorName}</p>
                <p className="text-sm text-primary-600">Score: {r.score}/100</p>
                <div className="text-xs text-gray-500 mt-1">
                  Reliability: {r.reliabilityScore?.toFixed(0)}% | Delivery: {r.deliveryScore?.toFixed(0)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {quotations.length === 0 ? <p className="text-gray-500 text-center py-12">No quotations received yet</p> : (
        <div className="space-y-4">
          {quotations.map((q) => (
            <div key={q.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800 dark:text-white">{q.vendorCompany || q.vendorName}</h3>
                    {q.vendorScore >= 70 && <span className="flex items-center gap-1 text-xs text-amber-600"><HiStar /> Top Rated</span>}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                    <div><p className="text-xs text-gray-500">Unit Price</p><p className="font-semibold">₹{q.quotedPrice}</p></div>
                    <div><p className="text-xs text-gray-500">Delivery</p><p className="font-semibold">{q.deliveryDays} days</p></div>
                    <div><p className="text-xs text-gray-500">GST</p><p className="font-semibold">{q.gstPercentage}%</p></div>
                    <div><p className="text-xs text-gray-500">Total</p><p className="font-bold text-primary-600">₹{q.totalAmount}</p></div>
                  </div>
                  {q.message && <p className="text-sm text-gray-500 mt-2">"{q.message}"</p>}
                  <p className="text-xs text-gray-400 mt-1">Vendor Score: {q.vendorScore}/100</p>
                </div>
                <div>
                  {q.status === 'PENDING' && (
                    <button onClick={() => acceptQuotation(q.id)} className="btn-primary flex items-center gap-1">
                      <HiCheck /> Accept
                    </button>
                  )}
                  {q.status === 'ACCEPTED' && <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Accepted</span>}
                  {q.status === 'REJECTED' && <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">Rejected</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
