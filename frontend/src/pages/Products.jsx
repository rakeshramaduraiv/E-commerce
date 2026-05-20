import { useState, useEffect, useRef } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../store/authSlice'
import api from '../api/axios'
import { HiSearch, HiStar, HiShoppingCart, HiHeart, HiFilter, HiViewGrid, HiViewList, HiChevronLeft, HiChevronRight, HiLogout } from 'react-icons/hi'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'

export default function Products() {
  const { user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const dashPath = user ? `/${user.role.replace('ROLE_', '').toLowerCase()}` : null
  const handleLogout = () => { dispatch(logout()); navigate('/login') }
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(0)
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    minPrice: '', maxPrice: '', minRating: '',
    sort: searchParams.get('sort')?.split('-')[0] || 'createdAt',
    direction: searchParams.get('sort')?.split('-')[1] || 'desc',
    page: 0
  })
  const [searchInput, setSearchInput] = useState(filters.search)
  const [addingCart, setAddingCart] = useState({})
  const debounceRef = useRef(null)

  useEffect(() => { fetchProducts() }, [filters])
  useEffect(() => { fetchFilters() }, [])
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (searchInput !== filters.search) { setLoading(true); updateFilter('search', searchInput); }
    }, 400)
    return () => clearTimeout(debounceRef.current)
  }, [searchInput])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = { sort: filters.sort, direction: filters.direction, page: filters.page, size: 12 }
      if (filters.search) params.search = filters.search
      if (filters.category) params.category = filters.category
      if (filters.brand) params.brand = filters.brand
      if (filters.minPrice) params.minPrice = filters.minPrice
      if (filters.maxPrice) params.maxPrice = filters.maxPrice
      if (filters.minRating) params.minRating = filters.minRating
      const { data } = await api.get('/api/products/public', { params })
      setProducts(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const fetchFilters = async () => {
    try {
      const [catRes, brandRes] = await Promise.all([
        api.get('/api/products/public/categories'),
        api.get('/api/products/public/brands')
      ])
      setCategories(catRes.data.data || [])
      setBrands(brandRes.data.data || [])
    } catch (e) {}
  }

  const updateFilter = (key, value) => { setLoading(true); setFilters(prev => ({ ...prev, [key]: value, page: 0 })) }

  const addToCart = async (e, productId) => {
    e.preventDefault()
    e.stopPropagation()
    setAddingCart(p => ({ ...p, [productId]: true }))
    try {
      await api.post('/api/buyer/cart', { productId, quantity: 1 })
      toast.success('Added to cart!')
    } catch (err) { toast.error(err.response?.data?.message || 'Login to add to cart') }
    finally { setAddingCart(p => ({ ...p, [productId]: false })) }
  }

  const addToWishlist = async (productId) => {
    try {
      await api.post(`/api/buyer/wishlist/${productId}`)
      toast.success('Added to wishlist!')
    } catch (e) { toast.error('Login required') }
  }

  const ratingFilters = [4, 3, 2, 1]

  return (
    <div className="min-h-screen bg-flipkart-bg">
      {/* Top Nav */}
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-4 flex gap-4">
        {/* Sidebar */}
        <aside className={`w-60 shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="bg-white shadow-card rounded">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-800 flex items-center gap-2"><HiFilter /> Filters</h3>
              <button
                onClick={() => setFilters({ search: '', category: '', brand: '', minPrice: '', maxPrice: '', minRating: '', sort: 'createdAt', direction: 'desc', page: 0 })}
                className="text-primary-500 text-xs font-bold hover:underline"
              >CLEAR ALL</button>
            </div>

            {/* Categories */}
            <div className="px-4 py-3 border-b border-gray-100">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-widest mb-2">Category</h4>
              <div className="space-y-1 max-h-44 overflow-y-auto custom-scrollbar">
                {[{ categoryName: 'All Categories', categorySlug: '', categoryImage: null }, ...categories].map((c, i) => (
                  <button key={i} onClick={() => updateFilter('category', c.categorySlug || '')}
                    className={`flex items-center gap-3 text-sm w-full text-left py-1.5 rounded-lg px-2 transition ${filters.category === (c.categorySlug || '') ? 'bg-primary-50 text-primary-700 font-semibold shadow-sm' : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600'}`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 overflow-hidden bg-white shadow-sm border ${filters.category === (c.categorySlug || '') ? 'border-primary-500' : 'border-gray-200'}`}>
                      {c.categoryImage ? <img src={c.categoryImage} alt={c.categoryName} className="w-full h-full object-cover" /> : <div className="text-[10px] text-gray-400 font-bold">ALL</div>}
                    </div>
                    {c.categoryName}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="px-4 py-3 border-b border-gray-100">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-widest mb-2">Price Range</h4>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" className="input text-xs py-1.5"
                  value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} />
                <input type="number" placeholder="Max" className="input text-xs py-1.5"
                  value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} />
              </div>
            </div>

            {/* Rating */}
            <div className="px-4 py-3 border-b border-gray-100">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-widest mb-2">Customer Rating</h4>
              <div className="space-y-1.5">
                {ratingFilters.map(r => (
                  <button key={r} onClick={() => updateFilter('minRating', filters.minRating == r ? '' : r)}
                    className={`flex items-center gap-2 text-sm w-full text-left py-0.5 ${filters.minRating == r ? 'text-primary-600 font-semibold' : 'text-gray-700 hover:text-primary-500'}`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center shrink-0 ${filters.minRating == r ? 'bg-primary-500 border-primary-500' : 'border-gray-400'}`}>
                      {filters.minRating == r && <span className="text-white text-[8px]">✓</span>}
                    </span>
                    {r}★ & above
                  </button>
                ))}
              </div>
            </div>

            {/* Brands */}
            {brands.length > 0 && (
              <div className="px-4 py-3">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-widest mb-2">Brand</h4>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {brands.map(b => (
                    <button key={b} onClick={() => updateFilter('brand', filters.brand === b ? '' : b)}
                      className={`flex items-center gap-2 text-sm w-full text-left py-0.5 ${filters.brand === b ? 'text-primary-600 font-semibold' : 'text-gray-700 hover:text-primary-500'}`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center shrink-0 ${filters.brand === b ? 'bg-primary-500 border-primary-500' : 'border-gray-400'}`}>
                        {filters.brand === b && <span className="text-white text-[8px]">✓</span>}
                      </span>
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="bg-white shadow-card rounded px-4 py-3 flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-1 text-sm text-primary-600 font-semibold">
                <HiFilter /> Filters
              </button>
              <span className="text-sm text-flipkart-subtext hidden md:block">
                Showing {products.length} products
                {filters.search && <span> for "<strong>{filters.search}</strong>"</span>}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <select
                className="text-sm border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-primary-400 bg-white"
                value={`${filters.sort}-${filters.direction}`}
                onChange={e => { const [s, d] = e.target.value.split('-'); setFilters(prev => ({ ...prev, sort: s, direction: d, page: 0 })) }}
              >
                <option value="createdAt-desc">Sort: Newest First</option>
                <option value="basePrice-asc">Price: Low to High</option>
                <option value="basePrice-desc">Price: High to Low</option>
                <option value="averageRating-desc">Top Rated</option>
                <option value="totalSales-desc">Best Selling</option>
              </select>
              <div className="flex border border-gray-200 rounded overflow-hidden">
                <button onClick={() => setViewMode('grid')} className={`p-2 transition ${viewMode === 'grid' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-gray-50'}`}><HiViewGrid /></button>
                <button onClick={() => setViewMode('list')} className={`p-2 transition ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-gray-50'}`}><HiViewList /></button>
              </div>
            </div>
          </div>

          {/* Products */}
          {loading ? (
            <div className={`grid ${viewMode === 'grid' ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1'} gap-3`}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded shadow-card p-4 animate-pulse">
                  <div className="bg-gray-200 h-44 rounded mb-3" />
                  <div className="bg-gray-200 h-3 rounded mb-2" />
                  <div className="bg-gray-200 h-3 rounded w-2/3 mb-2" />
                  <div className="bg-gray-200 h-4 rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded shadow-card text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-700 font-semibold text-lg">No products found</p>
              <p className="text-flipkart-subtext text-sm mt-1">Try adjusting your search or filters</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {products.map(p => (
                <div key={p.id} className="bg-white rounded shadow-card hover:shadow-card-hover transition-shadow group relative">
                  <button onClick={() => addToWishlist(p.id)} className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white shadow hover:text-red-500 transition text-gray-400">
                    <HiHeart className="w-4 h-4" />
                  </button>
                  <Link to={`/products/${p.id}`}>
                    <div className="h-44 flex items-center justify-center p-3 bg-gray-50 rounded-t overflow-hidden">
                      {p.thumbnailImage
                        ? <img src={p.thumbnailImage} alt={p.productName} className="h-full object-contain group-hover:scale-105 transition-transform duration-300" />
                        : <div className="text-gray-300 text-4xl">📦</div>}
                    </div>
                  </Link>
                  <div className="p-3">
                    <p className="text-xs text-flipkart-subtext mb-0.5">{p.brand || p.categoryName}</p>
                    <Link to={`/products/${p.id}`}>
                      <h3 className="text-sm text-gray-800 line-clamp-2 hover:text-primary-600 font-medium leading-snug">{p.productName}</h3>
                    </Link>
                    {p.averageRating > 0 && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="inline-flex items-center gap-0.5 bg-green-600 text-white text-xs px-1.5 py-0.5 rounded font-semibold">
                          {p.averageRating} <HiStar className="w-3 h-3" />
                        </span>
                        <span className="text-flipkart-subtext text-xs">({p.totalReviews})</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-base font-bold text-gray-900">₹{Number(p.finalPrice).toLocaleString('en-IN')}</span>
                      {p.discountPercentage > 0 && <>
                        <span className="text-sm text-flipkart-subtext line-through">₹{Number(p.basePrice).toLocaleString('en-IN')}</span>
                        <span className="text-xs text-green-600 font-semibold">{p.discountPercentage}% off</span>
                      </>}
                    </div>
                    <p className="text-green-600 text-xs mt-0.5 font-medium">Free Delivery</p>
                    <button onClick={(e) => addToCart(e, p.id)} disabled={addingCart[p.id]} className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 rounded bg-flipkart-yellow hover:bg-yellow-500 text-white text-xs font-bold transition shadow-sm disabled:opacity-60">
                      {addingCart[p.id] ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><HiShoppingCart className="w-3.5 h-3.5" /> ADD TO CART</>}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {products.map(p => (
                <div key={p.id} className="bg-white rounded shadow-card hover:shadow-card-hover transition-shadow flex gap-4 p-4 group">
                  <Link to={`/products/${p.id}`} className="shrink-0 w-36 h-36 flex items-center justify-center bg-gray-50 rounded overflow-hidden">
                    {p.thumbnailImage
                      ? <img src={p.thumbnailImage} alt={p.productName} className="h-full object-contain group-hover:scale-105 transition-transform" />
                      : <div className="text-gray-300 text-3xl">📦</div>}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-flipkart-subtext">{p.brand || p.categoryName}</p>
                    <Link to={`/products/${p.id}`}><h3 className="font-medium text-gray-800 hover:text-primary-600 line-clamp-2 mt-0.5">{p.productName}</h3></Link>
                    <p className="text-xs text-flipkart-subtext mt-0.5">by {p.vendorName}</p>
                    {p.averageRating > 0 && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="inline-flex items-center gap-0.5 bg-green-600 text-white text-xs px-1.5 py-0.5 rounded font-semibold">{p.averageRating} <HiStar className="w-3 h-3" /></span>
                        <span className="text-flipkart-subtext text-xs">({p.totalReviews})</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xl font-bold text-gray-900">₹{Number(p.finalPrice).toLocaleString('en-IN')}</span>
                      {p.discountPercentage > 0 && <>
                        <span className="text-sm text-flipkart-subtext line-through">₹{Number(p.basePrice).toLocaleString('en-IN')}</span>
                        <span className="text-sm text-green-600 font-semibold">{p.discountPercentage}% off</span>
                      </>}
                    </div>
                    <p className="text-green-600 text-xs mt-0.5 font-medium">Free Delivery</p>
                    <div className="flex items-center gap-2 mt-3">
                      <button onClick={(e) => addToCart(e, p.id)} disabled={addingCart[p.id]} className="flex items-center gap-1.5 px-5 py-2 rounded bg-flipkart-yellow hover:bg-yellow-500 text-white text-sm font-bold transition shadow-sm disabled:opacity-60">
                        {addingCart[p.id] ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><HiShoppingCart className="w-4 h-4" /> ADD TO CART</>}
                      </button>
                      <button onClick={() => addToWishlist(p.id)} className="flex items-center gap-1.5 px-5 py-2 rounded bg-flipkart-green hover:bg-green-600 text-white text-sm font-bold transition shadow-sm">
                        <HiHeart className="w-4 h-4" /> WISHLIST
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6">
              <button disabled={filters.page === 0} onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
                className="p-2 rounded border border-gray-300 disabled:opacity-40 hover:border-primary-400 transition">
                <HiChevronLeft className="w-4 h-4" />
              </button>
              {[...Array(Math.min(totalPages, 7))].map((_, i) => (
                <button key={i} onClick={() => setFilters(p => ({ ...p, page: i }))}
                  className={`w-9 h-9 rounded font-medium text-sm transition ${filters.page === i ? 'bg-primary-500 text-white' : 'border border-gray-300 text-gray-700 hover:border-primary-400'}`}>
                  {i + 1}
                </button>
              ))}
              <button disabled={filters.page >= totalPages - 1} onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
                className="p-2 rounded border border-gray-300 disabled:opacity-40 hover:border-primary-400 transition">
                <HiChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
