import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { login, clearError } from '../store/authSlice'
import toast from 'react-hot-toast'
import { HiEye, HiEyeOff } from 'react-icons/hi'

const demoAccounts = [
  { label: 'Admin', email: 'admin@nectaragrow.com', password: 'Admin@123', color: 'bg-purple-500 hover:bg-purple-600' },
  { label: 'Vendor', email: 'vendor@test.com', password: 'Vendor@123', color: 'bg-blue-500 hover:bg-blue-600' },
  { label: 'Buyer', email: 'buyer@test.com', password: 'Buyer@123', color: 'bg-green-500 hover:bg-green-600' },
]

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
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

  const handleSubmit = (e) => { e.preventDefault(); dispatch(login(form)) }
  const quickLogin = (acc) => { setForm({ email: acc.email, password: acc.password }); dispatch(login({ email: acc.email, password: acc.password })) }

  return (
    <div className="min-h-screen flex bg-flipkart-bg">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-[40%] bg-primary-500 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-primary-400 opacity-40" />
        <div className="absolute -top-10 -right-10 w-56 h-56 rounded-full bg-primary-600 opacity-40" />

        <div className="relative z-10">
          <Link to="/" className="text-white font-extrabold text-3xl italic">
            Nectar<span className="text-yellow-400">Agrow</span>
          </Link>
          <p className="text-blue-100 text-sm mt-1 font-medium">India's Smart B2B Commerce Platform</p>
        </div>

        <div className="relative z-10 text-white">
          <h2 className="text-3xl font-bold leading-snug mb-3">
            Login &<br />get access to your<br />Orders, Wishlist<br />and Recommendations
          </h2>
          <p className="text-blue-200 text-sm">Join 10,000+ buyers and 500+ verified vendors</p>
        </div>

        <img
          src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/login_img_c4a81e.png"
          alt="Login"
          className="relative z-10 w-64 mx-auto"
        />
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="text-primary-500 font-extrabold text-3xl italic">
              Nectar<span className="text-yellow-400">Agrow</span>
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-card p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome Back!</h1>
            <p className="text-flipkart-subtext text-sm mb-6">Please enter your credentials to continue</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 border border-gray-300 rounded focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition text-sm"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="w-full px-4 py-3 pr-11 border border-gray-300 rounded focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition text-sm"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                    {showPass ? <HiEyeOff className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                  </button>
                </div>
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
                    Signing in...
                  </span>
                ) : 'LOGIN'}
              </button>
            </form>

            <div className="text-center mt-5">
              <span className="text-flipkart-subtext text-sm">New to NectarAgrow?</span>{' '}
              <Link to="/register" className="text-primary-500 font-bold text-sm hover:underline">Create an account</Link>
            </div>

            {/* Quick Demo Login */}
            <div className="mt-6 pt-5 border-t border-gray-100">
              <p className="text-center text-xs text-flipkart-subtext font-semibold uppercase tracking-widest mb-3">Quick Demo Login</p>
              <div className="grid grid-cols-3 gap-2">
                {demoAccounts.map(acc => (
                  <button
                    key={acc.label}
                    onClick={() => quickLogin(acc)}
                    disabled={loading}
                    className={`${acc.color} text-white py-2.5 rounded text-sm font-bold transition shadow-sm disabled:opacity-60`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 text-center text-xs text-gray-400 space-y-0.5">
                <p>Admin: admin@nectaragrow.com / Admin@123</p>
                <p>Vendor: vendor@test.com / Vendor@123</p>
                <p>Buyer: buyer@test.com / Buyer@123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
