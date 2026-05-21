from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Auth
class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "ROLE_BUYER"
    phone: Optional[str] = None
    company_name: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class AuthResponse(BaseModel):
    token: str
    role: str
    name: str
    email: str
    userId: int

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    phone: Optional[str] = None
    company_name: Optional[str] = None
    is_active: bool
    is_approved: bool
    created_at: Optional[datetime] = None
    class Config: from_attributes = True

# Product
class ProductCreate(BaseModel):
    product_name: str
    short_description: Optional[str] = None
    full_description: Optional[str] = None
    category_id: Optional[int] = None
    brand: Optional[str] = None
    sku: Optional[str] = None
    unit: str = "piece"
    minimum_order_quantity: int = 1
    maximum_order_quantity: Optional[int] = None
    base_price: float
    discount_percentage: float = 0
    gst_percentage: float = 18
    shipping_charge: float = 0
    stock_quantity: int = 0
    thumbnail_image: Optional[str] = None
    specifications: Optional[str] = None
    tags: Optional[str] = None

class ProductResponse(BaseModel):
    id: int
    vendor_id: int
    vendor_name: Optional[str] = None
    product_name: str
    product_slug: Optional[str] = None
    short_description: Optional[str] = None
    category_name: Optional[str] = None
    brand: Optional[str] = None
    base_price: float
    discount_percentage: float = 0
    final_price: float = 0
    gst_percentage: float = 18
    shipping_charge: float = 0
    stock_quantity: int = 0
    available_stock: int = 0
    product_status: str = "APPROVED"
    thumbnail_image: Optional[str] = None
    is_featured: bool = False
    average_rating: float = 0
    total_reviews: int = 0
    total_sales: int = 0
    view_count: int = 0
    specifications: Optional[str] = None
    tags: Optional[str] = None
    created_at: Optional[datetime] = None

# Category
class CategoryResponse(BaseModel):
    id: int
    category_name: str
    category_slug: Optional[str] = None
    category_image: Optional[str] = None
    parent_id: Optional[int] = None
    children: List["CategoryResponse"] = []
    class Config: from_attributes = True

# Cart
class CartAdd(BaseModel):
    productId: int
    quantity: int = 1

class CartResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    thumbnail_image: Optional[str] = None
    price: float
    quantity: int
    available_stock: int
    vendor_name: Optional[str] = None

# Enquiry
class EnquiryCreate(BaseModel):
    productName: str
    quantity: int
    budget: Optional[float] = None
    location: Optional[str] = None
    urgency: str = "NORMAL"
    description: Optional[str] = None

class EnquiryResponse(BaseModel):
    id: int
    buyer_name: Optional[str] = None
    product_name: str
    quantity: int
    budget: Optional[float] = None
    location: Optional[str] = None
    urgency: str
    status: str
    created_at: Optional[datetime] = None
    class Config: from_attributes = True

# Quotation
class QuotationCreate(BaseModel):
    enquiryId: int
    quotedPrice: float
    deliveryDays: int
    gstPercentage: float = 18
    shippingCharge: float = 0
    message: Optional[str] = None

# Order
class OrderResponse(BaseModel):
    id: int
    buyer_name: Optional[str] = None
    vendor_name: Optional[str] = None
    total_amount: float
    payment_status: str
    order_status: str
    tracking_id: Optional[str] = None
    created_at: Optional[datetime] = None

# Dashboard
class BuyerDashboard(BaseModel):
    totalEnquiries: int = 0
    activeOrders: int = 0
    completedOrders: int = 0
    totalSpending: float = 0

class VendorDashboard(BaseModel):
    totalProducts: int = 0
    activeQuotations: int = 0
    completedOrders: int = 0
    monthlyRevenue: float = 0

class AdminDashboard(BaseModel):
    totalUsers: int = 0
    totalVendors: int = 0
    totalBuyers: int = 0
    totalOrders: int = 0
    activeEnquiries: int = 0
    totalRevenue: float = 0

# Generic
class ApiResp(BaseModel):
    success: bool = True
    message: str = "Success"
    data: Optional[object] = None
