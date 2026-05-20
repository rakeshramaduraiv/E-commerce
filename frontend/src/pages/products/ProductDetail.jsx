import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import GlobalNavbar from '../../components/Navbar'
import { HiStar, HiShoppingCart, HiHeart, HiTruck, HiShieldCheck, HiArrowLeft, HiRefresh, HiBadgeCheck } from 'react-icons/hi'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')
  const [selectedVariants, setSelectedVariants] = useState({})
  const [pincode, setPincode] = useState('')
  const [deliveryMsg, setDeliveryMsg] = useState('')

  useEffect(() => { fetchProduct() }, [id])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/api/products/public/${id}`)
      setProduct(data.data)
      api.get(`/api/products/public/${id}/related`).then(r => setRelated(r.data.data || []))
      api.get(`/api/products/public/${id}/reviews`).then(r => setReviews(r.data.data?.content || []))
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const addToCart = async () => {
    try {
      await api.post('/api/buyer/cart', { productId: product.id, quantity })
      toast.success('Added to cart!')
    } catch (e) { toast.error(e.response?.data?.message || 'Login required') }
  }

  const addToWishlist = async () => {
    try {
      await api.post(`/api/buyer/wishlist/${product.id}`)
      toast.success('Added to wishlist!')
    } catch (e) { toast.error('Login required') }
  }

  const checkDelivery = () => {
    if (pincode.length === 6) setDeliveryMsg(`Delivery by ${getDeliveryDate()} to ${pincode}`)
    else toast.error('Enter valid 6-digit pincode')
  }

  const getDeliveryDate = () => {
    const d = new Date(); d.setDate(d.getDate() + 5)
    return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  if (loading) return (
    <div className="min-h-screen bg-flipkart-bg flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!product) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500 text-lg">Product not found</p>
    </div>
  )

  const images = product.images?.length > 0 ? product.images.map(i => i.imageUrl) : (product.thumbnailImage ? [product.thumbnailImage] : [])
  let specs = null
  try { specs = product.specifications ? JSON.parse(product.specifications) : null } catch (e) { specs = null }
  const gstAmt = ((product.finalPrice || 0) * (product.gstPercentage || 0) / 100).toFixed(2)
  const totalPrice = (parseFloat(product.finalPrice || 0) + parseFloat(gstAmt) + parseFloat(product.shippingCharge || 0)).toFixed(2)
  const variantNames = product.variants?.length > 0 ? [...new Set(product.variants.map(v => v.variantName))] : []

  return (
    <div className="min-h-screen bg-flipkart-bg">
      {/* Navbar */}
      <GlobalNavbar />

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 py-2 text-xs text-flipkart-subtext">
        <Link to="/" className="hover:text-primary-500">Home</Link>
        <span className="mx-1">›</span>
        {product.categoryName && <><Link to={`/products?category=${product.categorySlug}`} className="hover:text-primary-500">{product.categoryName}</Link><span className="mx-1">›</span></>}
        <span className="text-gray-700">{product.productName}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Left: Image Gallery */}
          <div className="lg:w-[380px] shrink-0">
            <div className="bg-white shadow-card rounded sticky top-4">
              <div className="flex">
                {/* Thumbnail Strip */}
                {images.length > 1 && (
                  <div className="flex flex-col gap-2 p-3 border-r border-gray-100">
                    {images.map((img, i) => (
                      <button key={i} onClick={() => setSelectedImage(i)}
                        className={`w-14 h-14 rounded border-2 overflow-hidden shrink-0 transition ${selectedImage === i ? 'border-primary-500' : 'border-gray-200 hover:border-primary-300'}`}>
                        <img src={img} alt="" className="w-full h-full object-contain" />
                      </button>
                    ))}
                  </div>
                )}
                {/* Main Image */}
                <div className="flex-1 flex items-center justify-center p-6 min-h-72">
                  {images.length > 0
                    ? <img src={images[selectedImage]} alt={product.productName} className="max-h-72 max-w-full object-contain" />
                    : <div className="text-gray-300 text-6xl">📦</div>}
                </div>
              </div>
              {/* Action Buttons */}
              <div className="flex gap-3 p-4 border-t border-gray-100">
                <button onClick={addToCart} className="flex-1 flex items-center justify-center gap-2 py-3 rounded bg-flipkart-yellow hover:bg-yellow-500 text-white font-bold text-sm transition shadow">
                  <HiShoppingCart className="w-5 h-5" /> ADD TO CART
                </button>
                <button onClick={addToWishlist} className="flex items-center justify-center p-3 border border-gray-300 rounded hover:border-red-400 hover:text-red-500 transition">
                  <HiHeart className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Center: Product Info */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="bg-white shadow-card rounded p-5">
              {product.brand && <p className="text-primary-500 text-sm font-semibold mb-1">{product.brand}</p>}
              <h1 className="text-xl font-semibold text-gray-900 leading-snug">{product.productName}</h1>
              <p className="text-flipkart-subtext text-sm mt-1">by <span className="text-primary-500">{product.vendorCompany || product.vendorName}</span></p>

              {product.averageRating > 0 && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1 bg-green-600 text-white text-sm px-2.5 py-0.5 rounded font-bold">
                    {product.averageRating} <HiStar className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-flipkart-subtext text-sm">{product.totalReviews} Ratings & Reviews</span>
                  <span className="text-flipkart-subtext text-sm">| {product.totalSales} Sold</span>
                </div>
              )}

              <div className="border-t border-gray-100 mt-4 pt-4">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-3xl font-bold text-gray-900">₹{Number(totalPrice).toLocaleString('en-IN')}</span>
                  {product.discountPercentage > 0 && <>
                    <span className="text-lg text-flipkart-subtext line-through">₹{Number(product.basePrice).toLocaleString('en-IN')}</span>
                    <span className="text-green-600 text-lg font-bold">{product.discountPercentage}% off</span>
                  </>}
                </div>
                <p className="text-xs text-flipkart-subtext mt-1">
                  ₹{product.finalPrice} + ₹{gstAmt} GST ({product.gstPercentage}%) {product.shippingCharge > 0 ? `+ ₹${product.shippingCharge} shipping` : '+ FREE Shipping'}
                </p>
              </div>

              {/* Variants */}
              {variantNames.map(name => (
                <div key={name} className="mt-4">
                  <p className="text-sm font-semibold text-gray-700 mb-2">{name}</p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.filter(v => v.variantName === name).map(v => (
                      <button key={v.id}
                        onClick={() => setSelectedVariants(prev => ({ ...prev, [name]: v.id }))}
                        className={`px-3 py-1.5 rounded border text-sm transition ${selectedVariants[name] === v.id ? 'border-primary-500 text-primary-600 bg-primary-50 font-semibold' : 'border-gray-300 text-gray-700 hover:border-primary-400'}`}
                      >
                        {v.variantValue} {v.priceDifference > 0 && `(+₹${v.priceDifference})`}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {/* Delivery Check */}
              <div className="mt-5 pt-4 border-t border-gray-100">
                <p className="text-sm font-semibold text-gray-700 mb-2">Delivery</p>
                <div className="flex gap-2">
                  <input
                    className="border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:border-primary-400 w-36"
                    placeholder="Enter pincode"
                    maxLength={6}
                    value={pincode}
                    onChange={e => setPincode(e.target.value.replace(/\D/g, ''))}
                  />
                  <button onClick={checkDelivery} className="text-primary-500 font-bold text-sm hover:text-primary-700 transition">Check</button>
                </div>
                {deliveryMsg && <p className="text-green-600 text-xs mt-1 font-medium">{deliveryMsg}</p>}
              </div>

              {/* Stock */}
              <div className="mt-3 flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${product.availableStock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className={`text-sm font-semibold ${product.availableStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {product.availableStock > 0 ? `In Stock (${product.availableStock} available)` : 'Out of Stock'}
                </span>
              </div>

              {/* Quantity */}
              {product.availableStock > 0 && (
                <div className="mt-3">
                  <label className="text-sm font-semibold text-gray-700 mr-3">Quantity:</label>
                  <select className="border border-gray-300 rounded px-3 py-1.5 text-sm outline-none focus:border-primary-400"
                    value={quantity} onChange={e => setQuantity(parseInt(e.target.value))}>
                    {[...Array(Math.min(product.availableStock, product.maximumOrderQuantity || 10))].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1}</option>
                    ))}
                  </select>
                  {product.minimumOrderQuantity > 1 && (
                    <p className="text-xs text-flipkart-subtext mt-1">Minimum order: {product.minimumOrderQuantity} {product.unit}</p>
                  )}
                </div>
              )}

              {/* Highlights */}
              {product.shortDescription && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Highlights</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{product.shortDescription}</p>
                </div>
              )}
            </div>

            {/* Specs, Description, Reviews Tabs */}
            <div className="bg-white shadow-card rounded">
              <div className="flex border-b border-gray-100">
                {['description', 'specifications', 'reviews'].map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`px-5 py-3.5 text-sm font-semibold capitalize transition ${activeTab === tab ? 'border-b-2 border-primary-500 text-primary-600' : 'text-flipkart-subtext hover:text-gray-700'}`}>
                    {tab}
                  </button>
                ))}
              </div>
              <div className="p-5">
                {activeTab === 'description' && (
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                    {product.fullDescription || product.shortDescription || 'No description available.'}
                  </p>
                )}
                {activeTab === 'specifications' && (
                  specs ? (
                    <table className="w-full text-sm">
                      <tbody>
                        {Object.entries(specs).map(([key, val]) => (
                          <tr key={key} className="border-b border-gray-50">
                            <td className="py-2.5 pr-4 text-flipkart-subtext w-40 font-medium">{key}</td>
                            <td className="py-2.5 text-gray-800">{val}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : <p className="text-flipkart-subtext text-sm">No specifications available.</p>
                )}
                {activeTab === 'reviews' && (
                  <div className="space-y-4">
                    {reviews.length === 0 ? (
                      <p className="text-flipkart-subtext text-sm">No reviews yet. Be the first to review!</p>
                    ) : reviews.map(r => (
                      <div key={r.id} className="border-b border-gray-100 pb-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="inline-flex items-center gap-0.5 bg-green-600 text-white text-xs px-1.5 py-0.5 rounded font-bold">
                            {r.rating} <HiStar className="w-3 h-3" />
                          </span>
                          <span className="text-sm font-semibold text-gray-800">{r.reviewTitle || 'Review'}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{r.reviewDescription}</p>
                        <p className="text-xs text-flipkart-subtext mt-2">{r.buyerName} • {new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Related */}
            {related.length > 0 && (
              <div className="bg-white shadow-card rounded p-5">
                <h2 className="fk-section-title mb-4">Similar Products</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {related.map(p => (
                    <Link key={p.id} to={`/products/${p.id}`} className="group text-center p-3 rounded border border-gray-100 hover:border-primary-300 hover:shadow-sm transition">
                      <div className="h-24 flex items-center justify-center mb-2 overflow-hidden">
                        {p.thumbnailImage
                          ? <img src={p.thumbnailImage} alt="" className="h-full object-contain group-hover:scale-105 transition-transform" />
                          : <div className="text-gray-300 text-2xl">📦</div>}
                      </div>
                      <h4 className="text-xs text-gray-700 line-clamp-2 font-medium">{p.productName}</h4>
                      <p className="text-sm font-bold text-primary-600 mt-1">₹{Number(p.finalPrice).toLocaleString('en-IN')}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Buy Box */}
          <div className="lg:w-64 shrink-0">
            <div className="bg-white shadow-card rounded p-4 sticky top-4 space-y-4">
              <div>
                <p className="text-xs text-flipkart-subtext font-medium mb-1">PRICE DETAILS</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">Price ({quantity} item)</span><span>₹{(product.finalPrice * quantity).toLocaleString('en-IN')}</span></div>
                  {product.discountPercentage > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>- ₹{((product.basePrice - product.finalPrice) * quantity).toLocaleString('en-IN')}</span></div>}
                  <div className="flex justify-between"><span className="text-gray-600">GST ({product.gstPercentage}%)</span><span>₹{(parseFloat(gstAmt) * quantity).toFixed(2)}</span></div>
                  <div className="flex justify-between text-green-600"><span>Delivery</span><span>{product.shippingCharge > 0 ? `₹${product.shippingCharge}` : 'FREE'}</span></div>
                  <div className="border-t border-dashed border-gray-200 pt-2 flex justify-between font-bold text-base">
                    <span>Total Amount</span><span>₹{(parseFloat(totalPrice) * quantity).toFixed(2)}</span>
                  </div>
                </div>
                {product.discountPercentage > 0 && (
                  <p className="text-green-600 text-xs font-semibold mt-2">You will save ₹{((product.basePrice - product.finalPrice) * quantity).toLocaleString('en-IN')} on this order</p>
                )}
              </div>

              {product.availableStock > 0 && (
                <>
                  <button onClick={addToCart} className="w-full flex items-center justify-center gap-2 py-3 rounded bg-flipkart-yellow hover:bg-yellow-500 text-white font-bold text-sm transition shadow">
                    <HiShoppingCart className="w-4 h-4" /> ADD TO CART
                  </button>
                  <button onClick={addToWishlist} className="w-full flex items-center justify-center gap-2 py-3 rounded bg-flipkart-green hover:bg-green-600 text-white font-bold text-sm transition shadow">
                    <HiHeart className="w-4 h-4" /> WISHLIST
                  </button>
                </>
              )}

              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-600"><HiTruck className="text-primary-500 w-4 h-4 shrink-0" /> Delivery in 3–5 business days</div>
                <div className="flex items-center gap-2 text-xs text-gray-600"><HiRefresh className="text-green-500 w-4 h-4 shrink-0" /> 10-Day Replacement Policy</div>
                <div className="flex items-center gap-2 text-xs text-gray-600"><HiShieldCheck className="text-flipkart-yellow w-4 h-4 shrink-0" /> Secure & Safe Payments</div>
              </div>

              <div className="pt-2 border-t border-gray-100 text-xs text-flipkart-subtext space-y-0.5">
                <p>Sold by: <span className="text-gray-700 font-semibold">{product.vendorCompany || product.vendorName}</span></p>
                {product.sku && <p>SKU: {product.sku}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
