from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, Numeric
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # ROLE_BUYER, ROLE_VENDOR, ROLE_ADMIN
    phone = Column(String(20))
    company_name = Column(String(200))
    is_active = Column(Boolean, default=True)
    is_approved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    category_name = Column(String(100), nullable=False)
    category_slug = Column(String(100), unique=True, index=True)
    category_image = Column(String(500))
    parent_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    children = relationship("Category", backref="parent", remote_side=[id], lazy="joined")

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_name = Column(String(200), nullable=False)
    product_slug = Column(String(250), unique=True, index=True)
    short_description = Column(String(500))
    full_description = Column(Text)
    category_id = Column(Integer, ForeignKey("categories.id"))
    brand = Column(String(100))
    sku = Column(String(50))
    unit = Column(String(20), default="piece")
    minimum_order_quantity = Column(Integer, default=1)
    maximum_order_quantity = Column(Integer)
    base_price = Column(Numeric(12, 2), nullable=False)
    discount_percentage = Column(Numeric(5, 2), default=0)
    gst_percentage = Column(Numeric(5, 2), default=18)
    shipping_charge = Column(Numeric(10, 2), default=0)
    stock_quantity = Column(Integer, default=0)
    reserved_stock = Column(Integer, default=0)
    product_status = Column(String(30), default="APPROVED")
    thumbnail_image = Column(String(500))
    is_featured = Column(Boolean, default=False)
    average_rating = Column(Float, default=0)
    total_reviews = Column(Integer, default=0)
    total_sales = Column(Integer, default=0)
    view_count = Column(Integer, default=0)
    specifications = Column(Text)
    tags = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    vendor = relationship("User", foreign_keys=[vendor_id], lazy="joined")
    category = relationship("Category", foreign_keys=[category_id], lazy="joined")

    @property
    def available_stock(self):
        return self.stock_quantity - (self.reserved_stock or 0)

    @property
    def final_price(self):
        discount = float(self.base_price) * float(self.discount_percentage or 0) / 100
        return round(float(self.base_price) - discount, 2)

class CartItem(Base):
    __tablename__ = "cart_items"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)
    product = relationship("Product", lazy="joined")

class Wishlist(Base):
    __tablename__ = "wishlists"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    product = relationship("Product", lazy="joined")

class Enquiry(Base):
    __tablename__ = "enquiries"
    id = Column(Integer, primary_key=True, index=True)
    buyer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_name = Column(String(200), nullable=False)
    quantity = Column(Integer, nullable=False)
    budget = Column(Numeric(12, 2))
    location = Column(String(200))
    urgency = Column(String(20), default="NORMAL")
    description = Column(Text)
    status = Column(String(30), default="OPEN")
    created_at = Column(DateTime, default=datetime.utcnow)
    buyer = relationship("User", foreign_keys=[buyer_id], lazy="joined")

class Quotation(Base):
    __tablename__ = "quotations"
    id = Column(Integer, primary_key=True, index=True)
    enquiry_id = Column(Integer, ForeignKey("enquiries.id"), nullable=False)
    vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    quoted_price = Column(Numeric(12, 2), nullable=False)
    delivery_days = Column(Integer, nullable=False)
    gst_percentage = Column(Numeric(5, 2), default=18)
    shipping_charge = Column(Numeric(10, 2), default=0)
    total_amount = Column(Numeric(12, 2), nullable=False)
    message = Column(Text)
    status = Column(String(20), default="PENDING")
    created_at = Column(DateTime, default=datetime.utcnow)
    vendor = relationship("User", foreign_keys=[vendor_id], lazy="joined")
    enquiry = relationship("Enquiry", lazy="joined")

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    buyer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vendor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    quotation_id = Column(Integer, ForeignKey("quotations.id"), nullable=True)
    total_amount = Column(Numeric(12, 2), nullable=False)
    payment_status = Column(String(20), default="PENDING")
    order_status = Column(String(20), default="PENDING")
    tracking_id = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)
    buyer = relationship("User", foreign_keys=[buyer_id], lazy="joined")
    vendor = relationship("User", foreign_keys=[vendor_id], lazy="joined")

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
