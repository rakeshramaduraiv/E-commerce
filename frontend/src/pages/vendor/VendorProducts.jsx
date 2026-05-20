import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { HiPlus, HiPencil, HiTrash, HiX, HiEye, HiExclamation } from 'react-icons/hi'

const statusColors = { DRAFT: 'bg-gray-100 text-gray-700', PENDING_APPROVAL: 'bg-amber-100 text-amber-700', APPROVED: 'bg-green-100 text-green-700', REJECTED: 'bg-red-100 text-red-700', OUT_OF_STOCK: 'bg-orange-100 text-orange-700', INACTIVE: 'bg-gray-100 text-gray-500' }

export default function VendorProducts() {
  const [products, setProducts] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ productName: '', shortDescription: '', fullDescription: '', categoryId: '', brand: '', sku: '', unit: 'piece', minimumOrderQuantity: 1, basePrice: '', discountPercentage: '0', gstPercentage: '18', shippingCharge: '0', stockQuantity: '', thumbnailImage: '', specifications: '', tags: '' })

  useEffect(() => { fetchProducts(); fetchLowStock(); fetchCategories() }, [])

  const fetchProducts = async () => {
    try { const { data } = await api.get('/api/vendor/products'); setProducts(data.data?.content || []) }
    catch (e) { console.error(e) }
    setLoading(false)
  }

  const fetchLowStock = async () => {
    try { const { data } = await api.get('/api/vendor/products/low-stock'); setLowStock(data.data || []) }
    catch (e) {}
  }

  const fetchCategories = async () => {
    try { const { data } = await api.get('/api/products/public/categories'); setCategories(data.data || []) }
    catch (e) {}
  }

  const openModal = (product = null) => {
    if (product) {
      setEditing(product)
      setForm({ productName: product.productName || '', shortDescription: product.shortDescription || '', fullDescription: '', categoryId: '', brand: product.brand || '', sku: product.sku || '', unit: product.unit || 'piece', minimumOrderQuantity: product.minimumOrderQuantity || 1, basePrice: product.basePrice || '', discountPercentage: product.discountPercentage || '0', gstPercentage: product.gstPercentage || '18', shippingCharge: product.shippingCharge || '0', stockQuantity: product.stockQuantity || '', thumbnailImage: product.thumbnailImage || '', specifications: product.specifications || '', tags: product.tags || '' })
    } else {
      setEditing(null)
      setForm({ productName: '', shortDescription: '', fullDescription: '', categoryId: '', brand: '', sku: '', unit: 'piece', minimumOrderQuantity: 1, basePrice: '', discountPercentage: '0', gstPercentage: '18', shippingCharge: '0', stockQuantity: '', thumbnailImage: '', specifications: '', tags: '' })
    }
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = { ...form, basePrice: parseFloat(form.basePrice), stockQuantity: parseInt(form.stockQuantity) || 0, discountPercentage: parseFloat(form.discountPercentage) || 0, gstPercentage: parseFloat(form.gstPercentage) || 18, shippingCharge: parseFloat(form.shippingCharge) || 0, minimumOrderQuantity: parseInt(form.minimumOrderQuantity) || 1, categoryId: form.categoryId ? parseInt(form.categoryId) : null }
    try {
      if (editing) { await api.put(`/api/vendor/products/${editing.id}`, payload); toast.success('Product updated') }
      else { await api.post('/api/vendor/products', payload); toast.success('Product created! Pending approval.') }
      setShowModal(false); fetchProducts()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return
    try { await api.delete(`/api/vendor/products/${id}`); toast.success('Deleted'); fetchProducts() }
    catch (e) { toast.error('Failed') }
  }

  const flatCategories = (cats, prefix = '') => cats.flatMap(c => [{ id: c.id, name: prefix + c.categoryName }, ...(c.children ? flatCategories(c.children, prefix + '  ') : [])])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Products</h1>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2"><HiPlus /> Add Product</button>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="card border-l-4 border-l-amber-500 mb-6 flex items-center gap-3">
          <HiExclamation className="w-6 h-6 text-amber-500" />
          <div>
            <p className="font-medium text-gray-800 dark:text-white">Low Stock Alert</p>
            <p className="text-sm text-gray-500">{lowStock.length} product(s) have stock below 10 units</p>
          </div>
        </div>
      )}

      {loading ? <div className="grid md:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="card animate-pulse h-52" />)}</div> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(p => (
            <div key={p.id} className="card">
              <div className="h-36 bg-gray-100 dark:bg-gray-700 rounded-lg mb-3 overflow-hidden flex items-center justify-center">
                {p.thumbnailImage ? <img src={p.thumbnailImage} alt={p.productName} className="w-full h-full object-cover" /> : <span className="text-gray-400 text-sm">No Image</span>}
              </div>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 dark:text-white line-clamp-1">{p.productName}</h3>
                  <p className="text-sm text-gray-500">{p.brand || p.categoryName || 'Uncategorized'}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[p.productStatus] || 'bg-gray-100'}`}>{p.productStatus?.replace('_', ' ')}</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div>
                  <span className="font-bold text-primary-600">₹{p.finalPrice}</span>
                  {p.discountPercentage > 0 && <span className="text-xs text-gray-400 line-through ml-1">₹{p.basePrice}</span>}
                </div>
                <span className={`text-sm ${p.availableStock < 10 ? 'text-red-500 font-medium' : 'text-gray-500'}`}>Stock: {p.availableStock}</span>
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                <HiEye className="w-3.5 h-3.5" /> {p.viewCount || 0} views • {p.totalSales || 0} sold
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => openModal(p)} className="flex-1 btn-secondary text-sm flex items-center justify-center gap-1"><HiPencil /> Edit</button>
                <button onClick={() => deleteProduct(p.id)} className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"><HiTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">{editing ? 'Edit' : 'Add'} Product</h2>
              <button onClick={() => setShowModal(false)}><HiX className="w-6 h-6 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name *</label><input className="input" value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <select className="input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                    <option value="">Select Category</option>
                    {flatCategories(categories).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand</label><input className="input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Short Description</label><textarea className="input h-16 resize-none" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} /></div>
              <div className="grid grid-cols-3 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Base Price (₹) *</label><input type="number" step="0.01" className="input" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} required /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Discount %</label><input type="number" className="input" value={form.discountPercentage} onChange={(e) => setForm({ ...form, discountPercentage: e.target.value })} /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GST %</label><input type="number" className="input" value={form.gstPercentage} onChange={(e) => setForm({ ...form, gstPercentage: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock *</label><input type="number" className="input" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} required /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU</label><input className="input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Unit</label><input className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="kg, piece, litre" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Thumbnail Image URL</label><input className="input" value={form.thumbnailImage} onChange={(e) => setForm({ ...form, thumbnailImage: e.target.value })} placeholder="https://..." /></div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tags (comma separated)</label><input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="organic, premium, bulk" /></div>
              <button type="submit" className="btn-primary w-full py-3">{editing ? 'Update' : 'Create'} Product</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
