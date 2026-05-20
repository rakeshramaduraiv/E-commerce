import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../api/axios'
import GlobalNavbar from '../components/Navbar'
import {
  HiSearch, HiShoppingCart, HiHeart, HiStar,
  HiChevronLeft, HiChevronRight, HiArrowRight,
  HiTruck, HiRefresh, HiShieldCheck, HiBadgeCheck
} from 'react-icons/hi'

/* ─── Carousel Banners ─────────────────────────────────────── */
const banners = [
  {
    id: 1,
    bg: 'linear-gradient(135deg, #1e3a5f 0%, #2874f0 100%)',
    tag: 'GRAND SALE',
    title: 'Biggest Sale of the Year',
    subtitle: 'Up to 80% off on electronics, fashion & more',
    cta: 'Shop Now',
    link: '/products',
    img: 'https://rukminim2.flixcart.com/image/832/832/xif0q/monitor/z/c/2/27-27m2-lg-original-imaghx9qzgvg6bf4.jpeg?q=70',
    accent: '#ff9f00',
  },
  {
    id: 2,
    bg: 'linear-gradient(135deg, #1a3c4e 0%, #26a541 100%)',
    tag: 'NEW ARRIVALS',
    title: 'Fresh Stock — Daily Updated',
    subtitle: 'Premium quality products at wholesale prices',
    cta: 'Explore Now',
    link: '/products',
    img: 'https://rukminim2.flixcart.com/image/832/832/xif0q/shoe/v/8/z/8-hs2017-sparx-original-imaghx9smhmpybyg.jpeg?q=70',
    accent: '#ffd700',
  },
  {
    id: 3,
    bg: 'linear-gradient(135deg, #4a1942 0%, #7b2ff7 100%)',
    tag: 'BULK DEALS',
    title: 'Vendor Partner Program',
    subtitle: 'Grow your business with 10,000+ buyers',
    cta: 'Become a Vendor',
    link: '/register',
    img: 'https://rukminim2.flixcart.com/image/416/416/xif0q/shopsy-product/n/t/q/-original-imaghxffyxcxhq9b.jpeg?q=70',
    accent: '#ff6161',
  },
]

/* ─── Static Category Icons ────────────────────────────────── */
const staticCategories = [
  { label: 'Electronics', icon: '📱', slug: 'electronics' },
  { label: 'Fashion', icon: '👗', slug: 'fashion' },
  { label: 'Home', icon: '🏠', slug: 'home' },
  { label: 'Appliances', icon: '🧊', slug: 'appliances' },
  { label: 'Beauty', icon: '💄', slug: 'beauty' },
  { label: 'Toys', icon: '🎮', slug: 'toys' },
  { label: 'Sports', icon: '🏋️', slug: 'sports' },
  { label: 'Grocery', icon: '🛒', slug: 'grocery' },
  { label: 'Books', icon: '📚', slug: 'books' },
  { label: 'Vehicles', icon: '🚗', slug: 'vehicles' },
]

/* ─── Category Bar ────────────────────────────────────────────── */
function CategoryBar({ categories }) {
  return (
    <div className="bg-white shadow-sm pb-2 pt-2 mb-2 relative z-10">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-6 overflow-x-auto scrollbar-hide">
        {(categories.length > 0 ? categories : staticCategories).slice(0, 10).map((c, i) => (
          <Link
            key={c.id || i}
            to={`/products?category=${c.categorySlug || c.slug}`}
            className="flex flex-col items-center gap-1 hover:text-primary-600 transition-colors shrink-0"
          >
            {c.icon && <span className="text-xl">{c.icon}</span>}
            <span className="text-xs font-medium text-gray-800">{c.categoryName || c.label}</span>
          </Link>
        ))}
        <Link to="/products" className="text-primary-500 text-xs font-bold whitespace-nowrap hover:underline shrink-0">
          View All →
        </Link>
      </div>
    </div>
  )
}

/* ─── Hero Carousel ─────────────────────────────────────────── */
function HeroCarousel({ bannerIdx, setBannerIdx }) {
  return (
    <div className="relative overflow-hidden" style={{ background: banners[bannerIdx].bg }}>
      <div className="max-w-7xl mx-auto px-4 py-10 md:py-14 flex items-center justify-between gap-8">
        <div className="flex-1 text-white">
          <span
            className="inline-block text-xs font-extrabold px-3 py-1 rounded-full mb-3 uppercase tracking-widest"
            style={{ background: banners[bannerIdx].accent, color: '#fff' }}
          >
            {banners[bannerIdx].tag}
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2 leading-tight">
            {banners[bannerIdx].title}
          </h1>
          <p className="text-white/80 text-base mb-6">{banners[bannerIdx].subtitle}</p>
          <Link
            to={banners[bannerIdx].link}
            className="inline-flex items-center gap-2 px-7 py-3 rounded font-bold text-sm shadow-lg transition hover:opacity-90"
            style={{ background: banners[bannerIdx].accent, color: '#fff' }}
          >
            {banners[bannerIdx].cta} <HiArrowRight />
          </Link>
        </div>
        <div className="hidden md:block w-52 h-52 shrink-0">
          <img
            src={banners[bannerIdx].img}
            alt={banners[bannerIdx].title}
            className="w-full h-full object-cover rounded-2xl shadow-2xl"
          />
        </div>
      </div>

      {/* Controls */}
      <button
        onClick={() => setBannerIdx(i => (i - 1 + banners.length) % banners.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white backdrop-blur-sm"
      >
        <HiChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={() => setBannerIdx(i => (i + 1) % banners.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white backdrop-blur-sm"
      >
        <HiChevronRight className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setBannerIdx(i)}
            className={`rounded-full transition-all ${i === bannerIdx ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/40'}`}
          />
        ))}
      </div>
    </div>
  )
}

/* ─── Product Card ──────────────────────────────────────────── */
function ProductCard({ p }) {
  return (
    <Link to={`/products/${p.id}`} className="group flex flex-col items-center p-4 hover:shadow-card-hover transition-shadow bg-white">
      <div className="w-full aspect-square overflow-hidden flex items-center justify-center mb-3 bg-gray-50">
        {p.thumbnailImage
          ? <img src={p.thumbnailImage} alt={p.productName} className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300" />
          : <div className="text-gray-300 text-4xl">📦</div>
        }
      </div>
      <div className="w-full">
        <h3 className="text-sm text-gray-800 line-clamp-2 leading-snug group-hover:text-primary-600 transition-colors">{p.productName}</h3>
        {p.averageRating > 0 && (
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className="fk-badge-rating">{p.averageRating} <HiStar className="w-3 h-3" /></span>
            <span className="text-flipkart-subtext text-xs">({p.totalReviews})</span>
          </div>
        )}
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <span className="fk-price">₹{Number(p.finalPrice).toLocaleString('en-IN')}</span>
          {p.basePrice > p.finalPrice && <span className="fk-mrp">₹{Number(p.basePrice).toLocaleString('en-IN')}</span>}
          {p.discountPercentage > 0 && <span className="fk-discount">{p.discountPercentage}% off</span>}
        </div>
        <p className="text-flipkart-green text-xs mt-1 font-medium">Free Delivery</p>
      </div>
    </Link>
  )
}

/* ─── Product Section ───────────────────────────────────────── */
function ProductSection({ title, subtitle, products, link, accent = '#2874f0' }) {
  if (!products.length) return null
  return (
    <section className="mb-4 bg-white shadow-card">
      <div className="flex items-end justify-between px-5 pt-4 pb-3 border-b border-gray-100">
        <div>
          <h2 className="fk-section-title" style={{ color: accent }}>{title}</h2>
          {subtitle && <p className="text-flipkart-subtext text-xs mt-0.5">{subtitle}</p>}
        </div>
        <Link
          to={link}
          className="flex items-center gap-1 px-4 py-2 rounded text-white text-xs font-bold"
          style={{ background: accent }}
        >
          VIEW ALL <HiArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 divide-x divide-y divide-gray-100">
        {products.slice(0, 5).map(p => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  )
}

/* ─── Category Card (homepage grid) ────────────────────────── */
function CategoryGrid({ categories }) {
  const displayCats = categories.length > 0 ? categories : staticCategories
  return (
    <section className="mb-4 bg-white shadow-card">
      <div className="px-5 pt-4 pb-3 border-b border-gray-100">
        <h2 className="fk-section-title">Shop by Category</h2>
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-0 divide-x divide-y divide-gray-100">
        {displayCats.map((c, i) => (
          <Link
            key={c.id || i}
            to={`/products?category=${c.categorySlug || c.slug}`}
            className="flex flex-col items-center gap-2 py-5 px-2 hover:bg-blue-50 transition group"
          >
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl bg-blue-50 group-hover:bg-blue-100 transition">
              {c.icon || c.categoryName?.[0] || '🛍️'}
            </div>
            <span className="text-xs text-center text-gray-700 font-medium leading-tight">
              {c.categoryName || c.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ─── Trust Badges ──────────────────────────────────────────── */
function TrustBadges() {
  const badges = [
    { icon: <HiTruck className="w-6 h-6 text-primary-500" />, title: 'Free Delivery', sub: 'On orders above ₹499' },
    { icon: <HiRefresh className="w-6 h-6 text-flipkart-green" />, title: '10-Day Returns', sub: 'Hassle-free returns' },
    { icon: <HiShieldCheck className="w-6 h-6 text-flipkart-yellow" />, title: '100% Secure', sub: 'Safe & secure payments' },
    { icon: <HiBadgeCheck className="w-6 h-6 text-purple-500" />, title: 'Verified Vendors', sub: 'Trusted sellers only' },
  ]
  return (
    <section className="mb-4 bg-white shadow-card">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-gray-100">
        {badges.map((b, i) => (
          <div key={i} className="flex items-center gap-3 px-6 py-5">
            {b.icon}
            <div>
              <p className="text-sm font-bold text-gray-800">{b.title}</p>
              <p className="text-xs text-flipkart-subtext">{b.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ─── Vendor/Buyer CTA ──────────────────────────────────────── */
function CTABanners({ user }) {
  return (
    <section className="mb-4 grid md:grid-cols-2 gap-4">
      <div className="relative overflow-hidden rounded shadow-card bg-gradient-to-br from-blue-600 to-indigo-700 p-7 flex items-center justify-between">
        <div className="text-white">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-1">For Sellers</p>
          <h3 className="text-2xl font-extrabold mb-1">Become a Vendor</h3>
          <p className="text-blue-100 text-sm mb-4">Join 500+ vendors selling to thousands of buyers</p>
          <Link to="/register" className="inline-block px-5 py-2.5 bg-flipkart-yellow text-white rounded font-bold text-sm hover:bg-yellow-500 transition shadow">
            Register as Vendor
          </Link>
        </div>
        <div className="text-7xl opacity-20 font-extrabold select-none">🏪</div>
      </div>
      <div className="relative overflow-hidden rounded shadow-card bg-gradient-to-br from-green-500 to-teal-600 p-7 flex items-center justify-between">
        <div className="text-white">
          <p className="text-xs font-bold uppercase tracking-widest text-green-100 mb-1">For Buyers</p>
          <h3 className="text-2xl font-extrabold mb-1">Bulk Procurement</h3>
          <p className="text-green-100 text-sm mb-4">Post requirements & get competitive quotes</p>
          <Link to={user ? '/buyer/enquiries/new' : '/login'} className="inline-block px-5 py-2.5 bg-white text-green-700 rounded font-bold text-sm hover:bg-green-50 transition shadow">
            Post Enquiry
          </Link>
        </div>
        <div className="text-7xl opacity-20 font-extrabold select-none">📋</div>
      </div>
    </section>
  )
}

/* ─── Footer ─────────────────────────────────────────────────── */
function Footer({ categories }) {
  return (
    <footer className="bg-gray-800 text-gray-400 mt-4">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-widest">About</h4>
          <div className="space-y-2 text-xs">
            {['About Us', 'Careers', 'Press', 'Blog', 'Terms & Conditions', 'Privacy Policy'].map(l => (
              <div key={l}><a href="#" className="hover:text-white transition">{l}</a></div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-widest">Help</h4>
          <div className="space-y-2 text-xs">
            {['Payments', 'Shipping', 'Return Policy', 'FAQ', 'Report Infringement', 'Contact Us'].map(l => (
              <div key={l}><a href="#" className="hover:text-white transition">{l}</a></div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-widest">Categories</h4>
          <div className="space-y-2 text-xs">
            {(categories.length > 0 ? categories : staticCategories).slice(0, 6).map((c, i) => (
              <div key={c.id || i}>
                <Link to={`/products?category=${c.categorySlug || c.slug}`} className="hover:text-white transition">
                  {c.categoryName || c.label}
                </Link>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-widest">Consumer Policy</h4>
          <div className="space-y-2 text-xs">
            {['Cancellation', 'Returns', 'Grievance Officer', 'Report Infringement'].map(l => (
              <div key={l}><a href="#" className="hover:text-white transition">{l}</a></div>
            ))}
          </div>
          <div className="mt-6">
            <h4 className="text-white font-bold mb-2 text-sm">Contact Us</h4>
            <p className="text-xs">support@nectaragrow.com</p>
            <p className="text-xs mt-1">+91 98765 43210</p>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-700 py-4 text-center text-xs text-gray-500">
        © 2024 Nectar Agrow Trading Corporation. All rights reserved.
      </div>
    </footer>
  )
}

/* ─── Main Home Component ────────────────────────────────────── */
export default function Home() {
  const { user } = useSelector((state) => state.auth)
  const [featured, setFeatured] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [bestSellers, setBestSellers] = useState([])
  const [categories, setCategories] = useState([])
  const [bannerIdx, setBannerIdx] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/api/products/public/featured').then(r => setFeatured(r.data.data || [])).catch(() => {})
    api.get('/api/products/public/new-arrivals').then(r => setNewArrivals(r.data.data || [])).catch(() => {})
    api.get('/api/products/public/bestsellers').then(r => setBestSellers(r.data.data || [])).catch(() => {})
    api.get('/api/products/public/categories').then(r => setCategories(r.data.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setBannerIdx(i => (i + 1) % banners.length), 5000)
    return () => clearInterval(timer)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/products?search=${encodeURIComponent(searchQuery)}`)
  }

  return (
    <div className="min-h-screen bg-flipkart-bg">
      <GlobalNavbar />
      <CategoryBar categories={categories} />

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-0">
        {/* Hero Carousel */}
        <div className="rounded overflow-hidden shadow-card mb-4">
          <HeroCarousel bannerIdx={bannerIdx} setBannerIdx={setBannerIdx} />
        </div>

        {/* Category Grid */}
        <CategoryGrid categories={categories} />

        {/* Trust Badges */}
        <TrustBadges />

        {/* Product Sections */}
        <ProductSection
          title="⭐ Featured Products"
          subtitle="Handpicked by our experts"
          products={featured}
          link="/products?sort=totalSales-desc"
          accent="#2874f0"
        />
        <ProductSection
          title="🔥 Best Sellers"
          subtitle="Most loved by customers"
          products={bestSellers}
          link="/products?sort=totalSales-desc"
          accent="#ff6161"
        />
        <ProductSection
          title="🆕 New Arrivals"
          subtitle="Just landed in our catalog"
          products={newArrivals}
          link="/products?sort=createdAt-desc"
          accent="#26a541"
        />

        {/* CTA Banners */}
        <CTABanners user={user} />
      </main>

      <Footer categories={categories} />
    </div>
  )
}
