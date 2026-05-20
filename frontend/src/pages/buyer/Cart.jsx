import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { HiTrash, HiMinus, HiPlus, HiShoppingCart, HiHeart, HiShieldCheck, HiTruck } from 'react-icons/hi'

export default function Cart() {
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState([])
  const navigate = useNavigate()

  const handleCheckout = async () => {
    if (selected.length === 0) {
      toast.error('Please select items to checkout')
      return
    }
    try {
      setLoading(true)
      await api.post('/api/buyer/orders/checkout', selected)
      toast.success('Order placed successfully!')
      navigate('/buyer/orders')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to place order')
      setLoading(false)
    }
  }

  useEffect(() => { fetchCart() }, [])

  const fetchCart = async () => {
    try {
      const { data } = await api.get('/api/buyer/cart')
      const items = data.data || []
      setCart(items)
      setSelected(items.map(i => i.id))
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const updateQty = async (id, qty) => {
    try {
      if (qty <= 0) { await api.delete(`/api/buyer/cart/${id}`); toast.success('Item removed') }
      else { await api.patch(`/api/buyer/cart/${id}?quantity=${qty}`) }
      fetchCart()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to update') }
  }

  const remove = async (id) => {
    try { await api.delete(`/api/buyer/cart/${id}`); toast.success('Item removed'); fetchCart() }
    catch (e) { toast.error('Failed to remove') }
  }

  const moveToWishlist = async (id, productId) => {
    try {
      await api.post(`/api/buyer/wishlist/${productId}`)
      await api.delete(`/api/buyer/cart/${id}`)
      toast.success('Moved to wishlist')
      fetchCart()
    } catch (e) { toast.error('Failed') }
  }

  const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const toggleAll = () => setSelected(selected.length === cart.length ? [] : cart.map(i => i.id))

  const selectedItems = cart.filter(i => selected.includes(i.id))
  const subtotal = selectedItems.reduce((s, i) => s + (i.price * i.quantity), 0)
  const discount = selectedItems.reduce((s, i) => s + ((i.originalPrice || i.price) - i.price) * i.quantity, 0)
  const delivery = subtotal > 499 ? 0 : 40
  const total = subtotal + delivery

  if (loading) return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded shadow-card p-4 flex gap-4 animate-pulse">
          <div className="w-24 h-24 bg-gray-200 rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
            <div className="h-5 bg-gray-200 rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  )

  if (cart.length === 0) return (
    <div className="bg-white rounded shadow-card text-center py-20 px-6">
      <div className="text-7xl mb-4">🛒</div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">Your cart is empty!</h2>
      <p className="text-flipkart-subtext text-sm mb-6">Add items to it now.</p>
      <Link to="/products" className="inline-block px-8 py-3 bg-flipkart-yellow hover:bg-yellow-500 text-white font-bold rounded shadow transition">
        Shop Now
      </Link>
    </div>
  )

  return (
    <div className="min-h-screen bg-flipkart-bg">
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex gap-4 items-start">
          {/* Cart Items */}
          <div className="flex-1 min-w-0 space-y-3">
            {/* Select All */}
            <div className="bg-white rounded shadow-card px-4 py-3 flex items-center gap-3">
              <input type="checkbox" id="select-all" checked={selected.length === cart.length} onChange={toggleAll}
                className="w-4 h-4 accent-primary-500 cursor-pointer" />
              <label htmlFor="select-all" className="text-sm font-semibold text-gray-800 cursor-pointer">
                {selected.length === cart.length ? 'Deselect All' : 'Select All'} ({cart.length} items)
              </label>
            </div>

            {/* Items */}
            {cart.map(item => (
              <div key={item.id} className="bg-white rounded shadow-card p-4">
                <div className="flex gap-4">
                  {/* Checkbox */}
                  <div className="pt-1 shrink-0">
                    <input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggleSelect(item.id)}
                      className="w-4 h-4 accent-primary-500 cursor-pointer" />
                  </div>

                  {/* Image */}
                  <Link to={`/products/${item.productId}`} className="shrink-0 w-24 h-24 flex items-center justify-center bg-gray-50 rounded overflow-hidden border border-gray-100">
                    {item.thumbnailImage
                      ? <img src={item.thumbnailImage} alt={item.productName} className="h-full object-contain" />
                      : <div className="text-gray-300 text-3xl">📦</div>}
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${item.productId}`}>
                      <h3 className="font-medium text-gray-800 hover:text-primary-600 transition line-clamp-2 leading-snug">{item.productName}</h3>
                    </Link>
                    <p className="text-xs text-flipkart-subtext mt-0.5">Seller: {item.vendorName}</p>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-lg font-bold text-gray-900">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      <span className="text-xs text-flipkart-subtext">₹{item.price} × {item.quantity}</span>
                    </div>
                    <p className="text-green-600 text-xs mt-0.5 font-medium">Free Delivery</p>

                    {/* Qty + Actions */}
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center border border-gray-300 rounded overflow-hidden">
                        <button onClick={() => updateQty(item.id, item.quantity - 1)}
                          className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 transition">
                          <HiMinus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 py-1.5 text-sm font-semibold border-x border-gray-300 bg-white">{item.quantity}</span>
                        <button onClick={() => updateQty(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.availableStock}
                          className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 transition disabled:opacity-40">
                          <HiPlus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button onClick={() => remove(item.id)}
                        className="flex items-center gap-1 text-sm text-gray-600 hover:text-red-500 font-semibold transition">
                        <HiTrash className="w-4 h-4" /> REMOVE
                      </button>
                      <button onClick={() => moveToWishlist(item.id, item.productId)}
                        className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary-500 font-semibold transition">
                        <HiHeart className="w-4 h-4" /> WISHLIST
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Place Order Bottom */}
            <div className="bg-white rounded shadow-card px-4 py-4">
              <button onClick={handleCheckout} disabled={selected.length === 0} className="w-full py-3.5 bg-flipkart-yellow hover:bg-yellow-500 text-white font-bold text-base rounded shadow transition disabled:opacity-50">
                PLACE ORDER ({selectedItems.length} items)
              </button>
            </div>
          </div>

          {/* Price Summary */}
          <div className="w-72 shrink-0 sticky top-4 space-y-3">
            <div className="bg-white rounded shadow-card p-4">
              <h3 className="text-flipkart-subtext text-sm font-bold uppercase tracking-widest pb-3 border-b border-gray-100">
                Price Details
              </h3>
              <div className="space-y-3 py-3 text-sm border-b border-gray-100">
                <div className="flex justify-between">
                  <span className="text-gray-700">Price ({selectedItems.length} items)</span>
                  <span className="font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>− ₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-700">Delivery Charges</span>
                  <span className={delivery === 0 ? 'text-green-600 font-medium' : 'font-medium'}>
                    {delivery === 0 ? 'FREE' : `₹${delivery}`}
                  </span>
                </div>
              </div>
              <div className="flex justify-between pt-3 font-bold text-base">
                <span>Total Amount</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 && (
                <p className="text-green-600 text-xs font-semibold mt-2 pt-2 border-t border-dashed border-gray-200">
                  You will save ₹{discount.toLocaleString('en-IN')} on this order
                </p>
              )}
            </div>

            {/* Place Order */}
            <button onClick={handleCheckout} disabled={selected.length === 0} className="w-full py-3.5 bg-flipkart-yellow hover:bg-yellow-500 text-white font-bold text-base rounded shadow transition disabled:opacity-50">
              PLACE ORDER
            </button>

            {/* Trust */}
            <div className="bg-white rounded shadow-card px-4 py-3 space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <HiShieldCheck className="text-primary-500 w-4 h-4 shrink-0" />
                Safe and Secure Payments. Easy returns.
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <HiTruck className="text-green-500 w-4 h-4 shrink-0" />
                {subtotal > 499 ? 'Eligible for FREE delivery' : `Add ₹${499 - subtotal} more for FREE delivery`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
