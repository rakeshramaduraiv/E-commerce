import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { register, clearError } from '../store/authSlice'
import toast from 'react-hot-toast'
import { HiEye, HiEyeOff, HiCheckCircle } from 'react-icons/hi'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'ROLE_BUYER', phone: '', companyName: '' })
  const [showPass, setShowPass] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, loading, error } = useSelector(s => s.auth)

  useEffect(() => {
    if (user) navigate(`/${user.role.replace('ROLE_', '').toLowerCase()}`)
  }, [user, navigate])

  useEffect(() => {
    if (error) { toast.error(error); dispatch(clearError()) }
  }, [error, dispatch])

  const handleSubmit = (e) => { e.preventDefault(); dispatch(register(form)) }
  const set = (key, val) => setForm(p => ({ ...p, [key]: val }))

  const benefits = form.role === 'ROLE_VENDOR'
    ? ['Reach 10,000+ verified buyers', 'Manage products & quotations', 'Real-time analytics dashboard', 'Zero listing fees']
    : ['Shop from 500+ verified vendors', 'Bulk procurement & quotes', 'Exclusive deals & discounts', 'Easy returns & support']

  return (
    <div className="min-h-screen flex bg-flipkart-bg">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-[38%] bg-primary-500 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-primary-400 opacity-40" />
        <div className="absolute -top-8 -right-8 w-48 h-48 rounded-full bg-primary-600 opacity-40" />

        <div className="relative z-10">
          <Link to="/" className="text-white font-extrabold text-3xl italic">
            Nectar<span className="text-yellow-400">Agrow</span>
          </Link>
          <p className="text-blue-100 text-sm mt-1">India's Smart B2B Commerce Platform</p>
        </div>

        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-white mb-2 leading-snug">
            Looks like you're<br />new here!
          </h2>
          <p className="text-blue-100 text-sm mb-6">Sign up to get started with your {form.role === 'ROLE_VENDOR' ? 'selling' : 'procurement'} journey</p>
          <div className="space-y-2.5">
            {benefits.map((b, i) => (
              <div key={i} className="flex items-center gap-2 text-white text-sm">
                <HiCheckCircle className="text-yellow-400 w-4 h-4 shrink-0" />
                {b}
              </div>
            ))}
          </div>
        </div>

        <img
          src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
          alt="Register"
          className="relative z-10 w-56 mx-auto"
        />
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-8 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-6">
            <Link to="/" className="text-primary-500 font-extrabold text-3xl italic">
              Nectar<span className="text-yellow-400">Agrow</span>
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-card p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Create Account</h1>
            <p className="text-flipkart-subtext text-sm mb-5">Fill in the details to get started</p>

            {/* Role Toggle */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { value: 'ROLE_BUYER', label: '🛒 Buyer', sub: 'I want to shop' },
                { value: 'ROLE_VENDOR', label: '🏪 Vendor', sub: 'I want to sell' },
              ].map(r => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => set('role', r.value)}
                  className={`py-3 px-4 rounded border-2 text-left transition ${form.role === r.value ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <p className={`font-bold text-sm ${form.role === r.value ? 'text-primary-700' : 'text-gray-700'}`}>{r.label}</p>
                  <p className="text-xs text-flipkart-subtext mt-0.5">{r.sub}</p>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
                <input
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition text-sm"
                  placeholder="Enter your full name"
                  value={form.name} onChange={e => set('name', e.target.value)} required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address *</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition text-sm"
                  placeholder="Enter your email"
                  value={form.email} onChange={e => set('email', e.target.value)} required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password *</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="w-full px-4 py-3 pr-11 border border-gray-300 rounded focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition text-sm"
                    placeholder="Min 6 characters"
                    value={form.password} onChange={e => set('password', e.target.value)} required minLength={6}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? <HiEyeOff className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  {form.role === 'ROLE_VENDOR' ? 'Company Name *' : 'Company Name'}
                </label>
                <input
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition text-sm"
                  placeholder="Your company or business name"
                  value={form.companyName} onChange={e => set('companyName', e.target.value)}
                  required={form.role === 'ROLE_VENDOR'}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
                <input
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition text-sm"
                  placeholder="10-digit mobile number"
                  value={form.phone} onChange={e => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                />
              </div>

              <p className="text-xs text-flipkart-subtext">
                By continuing, you agree to NectarAgrow's{' '}
                <a href="#" className="text-primary-500 hover:underline">Terms of Use</a> and{' '}
                <a href="#" className="text-primary-500 hover:underline">Privacy Policy</a>.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded shadow transition-all disabled:opacity-60 text-sm tracking-wide"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating Account...
                  </span>
                ) : 'CREATE ACCOUNT'}
              </button>
            </form>

            <p className="text-center text-flipkart-subtext text-sm mt-5">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-500 font-bold hover:underline">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
