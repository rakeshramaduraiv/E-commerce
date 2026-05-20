import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { HiHeart, HiShoppingCart, HiTrash, HiStar, HiRefresh, HiSearch } from 'react-icons/hi'

export default function WishlistPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [addingCart, setAddingCart] = useState({})

  const fetchWishlist = useCallback(async () => {
    try {
      const { data } = await api.get('/api/buyer/wishlist')
      setItems(data.data || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchWishlist()
    const interval = setInterval(fetchWishlist, 60000)
    return () => clearInterval(interval)
  }, [fetchWishlist])

  const remove = async (productId) => {
    try {
      await api.delete(`/api/buyer/wishlist/${productId}`)
      toast.success('Removed from wishlist')
      fetchWishlist()
    } catch (e) { toast.error('Failed to remove') }
  }

  const addToCart = async (productId) => {
    setAddingCart(p => ({ ...p, [productId]: true }))
    try {
      await api.post('/api/buyer/cart', { productId, quantity: 1 })
      toast.success('Added to cart!')
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setAddingCart(p => ({ ...p, [productId]: false })) }
  }

  const filtered = items.filter(p =>
    !search || p.productName?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl shadow-card animate-pulse">
          <div className="h-44 bg-gray-200 rounded-t-xl" />
          <div className="p-3 space-y-2">
            <div className="h-3 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-8 bg-gray-200 rounded" />
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 flex items-center gap-2">
            <HiHeart className="text-red-500" /> My Wishlist
            <span className="text-base font-semibold text-flipkart-subtext">({items.length})</span>
          </h1>
          <p className="text-flipkart-subtext text-sm mt-0.5">Items you've saved for later</p>
        </div>
        <button onClick={fetchWishlist} className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition text-gray-500" title="Refresh">
          <HiRefresh className="w-4 h-4" />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl shadow-card text-center py-20">
          <HiHeart className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-gray-700 mb-1">Your wishlist is empty</h2>
          <p className="text-flipkart-subtext text-sm mb-5">Save items you like by clicking the ♥ icon on any product</p>
          <Link to="/products" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-lg shadow transition">
            <HiSearch className="w-4 h-4" /> Browse Products
          </Link>
        </div>
      ) : (
        <>
          {/* Search */}
          <div className="bg-white rounded-xl shadow-card px-4 py-3 flex items-center gap-2">
            <HiSearch className="text-gray-400 w-4 h-4 shrink-0" />
            <input className="flex-1 text-sm outline-none" placeholder="Search your wishlist..."
              value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button onClick={() => setSearch('')} className="text-gray-400 hover:text-gray-600 text-xs font-semibold">Clear</button>}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-xl shadow-card text-center py-10 text-flipkart-subtext">
              <p>No items matching "{search}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map(p => (
                <div key={p.id} className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-shadow group relative">
                  {/* Remove Button */}
                  <button
                    onClick={() => remove(p.id)}
                    className="absolute top-2 right-2 z-10 w-7 h-7 bg-white rounded-full shadow flex items-center justify-center text-gray-400 hover:text-red-500 transition"
                    title="Remove from wishlist"
                  >
                    <HiTrash className="w-3.5 h-3.5" />
                  </button>

                  {/* Product Image */}
                  <Link to={`/products/${p.id}`}>
                    <div className="h-44 bg-gray-50 rounded-t-xl overflow-hidden flex items-center justify-center p-3">
                      {p.thumbnailImage
                        ? <img src={p.thumbnailImage} alt={p.productName} className="h-full object-contain group-hover:scale-105 transition-transform duration-300" />
                        : <div className="text-gray-300 text-4xl">📦</div>}
                    </div>
                  </Link>

                  <div className="p-3">
                    {/* Brand */}
                    {p.brand && <p className="text-xs text-flipkart-subtext mb-0.5">{p.brand}</p>}

                    {/* Name */}
                    <Link to={`/products/${p.id}`}>
                      <h3 className="text-sm font-medium text-gray-800 line-clamp-2 hover:text-primary-600 transition leading-snug">{p.productName}</h3>
                    </Link>

                    {/* Rating */}
                    {p.averageRating > 0 && (
                      <div className="flex items-center gap-1 mt-1.5">
                        <span className="inline-flex items-center gap-0.5 bg-green-600 text-white text-xs px-1.5 py-0.5 rounded font-bold">
                          {p.averageRating} <HiStar className="w-3 h-3" />
                        </span>
                        <span className="text-xs text-flipkart-subtext">({p.totalReviews})</span>
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-base font-bold text-gray-900">₹{Number(p.finalPrice).toLocaleString('en-IN')}</span>
                      {p.discountPercentage > 0 && (
                        <>
                          <span className="text-xs text-flipkart-subtext line-through">₹{Number(p.basePrice).toLocaleString('en-IN')}</span>
                          <span className="text-xs text-green-600 font-semibold">{p.discountPercentage}% off</span>
                        </>
                      )}
                    </div>
                    <p className="text-green-600 text-xs mt-0.5 font-medium">Free Delivery</p>

                    {/* Add to Cart */}
                    <button
                      onClick={() => addToCart(p.id)}
                      disabled={addingCart[p.id]}
                      className="mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-flipkart-yellow hover:bg-yellow-500 text-white text-xs font-bold transition shadow-sm disabled:opacity-60"
                    >
                      {addingCart[p.id]
                        ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        : <><HiShoppingCart className="w-3.5 h-3.5" /> ADD TO CART</>
                      }
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
