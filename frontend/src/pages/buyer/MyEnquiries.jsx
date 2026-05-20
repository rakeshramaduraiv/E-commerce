import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

const statusColors = { OPEN: 'bg-blue-100 text-blue-700', QUOTED: 'bg-amber-100 text-amber-700', CLOSED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' }

export default function MyEnquiries() {
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/buyer/enquiries').then(({ data }) => setEnquiries(data.data?.content || [])).catch(console.error).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">My Enquiries</h1>
        <Link to="/buyer/enquiries/new" className="btn-primary">+ New Enquiry</Link>
      </div>
      {loading ? <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="card animate-pulse h-20" />)}</div> : (
        <div className="space-y-4">
          {enquiries.length === 0 ? <p className="text-gray-500 text-center py-12">No enquiries yet. Create your first one!</p> :
            enquiries.map((e) => (
              <div key={e.id} className="card flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">{e.productName}</h3>
                  <p className="text-sm text-gray-500">Qty: {e.quantity} | Budget: ₹{e.budget || 'N/A'} | {e.location || 'N/A'}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(e.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[e.status]}`}>{e.status}</span>
                  {e.quotationCount > 0 && (
                    <Link to={`/buyer/enquiries/${e.id}/compare`} className="text-sm text-primary-600 hover:underline">
                      {e.quotationCount} Quotation{e.quotationCount > 1 ? 's' : ''}
                    </Link>
                  )}
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
