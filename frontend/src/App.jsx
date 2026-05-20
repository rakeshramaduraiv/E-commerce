import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/products/ProductDetail'
import DashboardLayout from './components/DashboardLayout'
import BuyerDashboard from './pages/buyer/BuyerDashboard'
import CreateEnquiry from './pages/buyer/CreateEnquiry'
import MyEnquiries from './pages/buyer/MyEnquiries'
import BuyerOrders from './pages/buyer/BuyerOrders'
import VendorComparison from './pages/buyer/VendorComparison'
import Cart from './pages/buyer/Cart'
import WishlistPage from './pages/buyer/WishlistPage'
import VendorDashboard from './pages/vendor/VendorDashboard'
import VendorProducts from './pages/vendor/VendorProducts'
import VendorQuotations from './pages/vendor/VendorQuotations'
import VendorOrders from './pages/vendor/VendorOrders'
import VendorAnalytics from './pages/vendor/VendorAnalytics'
import AdminDashboard from './pages/admin/AdminDashboard'
import UserManagement from './pages/admin/UserManagement'
import AdminOrders from './pages/admin/AdminOrders'
import Notifications from './pages/Notifications'

function ProtectedRoute({ children, roles }) {
  const { user } = useSelector((state) => state.auth)
  if (!user) return <Navigate to="/login" />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />
  return children
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />

        <Route path="/buyer" element={<ProtectedRoute roles={['ROLE_BUYER']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<BuyerDashboard />} />
          <Route path="enquiries" element={<MyEnquiries />} />
          <Route path="enquiries/new" element={<CreateEnquiry />} />
          <Route path="enquiries/:id/compare" element={<VendorComparison />} />
          <Route path="orders" element={<BuyerOrders />} />
          <Route path="cart" element={<Cart />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        <Route path="/vendor" element={<ProtectedRoute roles={['ROLE_VENDOR']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<VendorDashboard />} />
          <Route path="products" element={<VendorProducts />} />
          <Route path="quotations" element={<VendorQuotations />} />
          <Route path="orders" element={<VendorOrders />} />
          <Route path="analytics" element={<VendorAnalytics />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        <Route path="/admin" element={<ProtectedRoute roles={['ROLE_ADMIN']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        {/* Catch-all redirect for unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
