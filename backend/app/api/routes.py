from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import Optional
from app.db.database import get_db
from app.models.models import *
from app.schemas.schemas import *
from app.core.security import hash_password, verify_password, create_access_token, get_current_user, require_role

router = APIRouter()

# ===== AUTH =====
@router.post("/api/auth/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(400, "Email already registered")
    if req.role == "ROLE_ADMIN":
        raise HTTPException(400, "Cannot register as admin")
    user = User(name=req.name, email=req.email, password=hash_password(req.password), role=req.role, phone=req.phone, company_name=req.company_name, is_active=True, is_approved=req.role == "ROLE_BUYER")
    db.add(user); db.commit(); db.refresh(user)
    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})
    return {"success": True, "message": "Registration successful", "data": {"token": token, "role": user.role, "name": user.name, "email": user.email, "userId": user.id}}

@router.post("/api/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or not verify_password(req.password, user.password):
        raise HTTPException(401, "Invalid email or password")
    if not user.is_active:
        raise HTTPException(401, "Account deactivated")
    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})
    return {"success": True, "message": "Login successful", "data": {"token": token, "role": user.role, "name": user.name, "email": user.email, "userId": user.id}}

@router.get("/api/auth/me")
def me(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == int(current_user["sub"])).first()
    return {"success": True, "data": UserResponse.from_orm(user).dict()}

# ===== PRODUCTS PUBLIC =====
@router.get("/api/products/public")
def get_products(search: Optional[str] = None, category: Optional[str] = None, brand: Optional[str] = None, minPrice: Optional[float] = None, maxPrice: Optional[float] = None, sort: str = "createdAt", direction: str = "desc", page: int = 0, size: int = 12, db: Session = Depends(get_db)):
    q = db.query(Product).filter(Product.product_status == "APPROVED")
    if search:
        pattern = f"%{search.lower()}%"
        q = q.filter(or_(func.lower(Product.product_name).like(pattern), func.lower(Product.brand).like(pattern), func.lower(Product.tags).like(pattern)))
    if category:
        cat = db.query(Category).filter(Category.category_slug == category).first()
        if cat: q = q.filter(Product.category_id == cat.id)
    if brand: q = q.filter(Product.brand == brand)
    if minPrice: q = q.filter(Product.base_price >= minPrice)
    if maxPrice: q = q.filter(Product.base_price <= maxPrice)

    order_col = Product.created_at
    if sort == "basePrice": order_col = Product.base_price
    elif sort == "averageRating": order_col = Product.average_rating
    elif sort == "totalSales": order_col = Product.total_sales
    q = q.order_by(order_col.desc() if direction == "desc" else order_col.asc())

    total = q.count()
    products = q.offset(page * size).limit(size).all()
    content = [_product_list(p) for p in products]
    return {"success": True, "data": {"content": content, "totalElements": total, "totalPages": (total + size - 1) // size}}

@router.get("/api/products/public/featured")
def featured(db: Session = Depends(get_db)):
    products = db.query(Product).filter(Product.product_status == "APPROVED", Product.is_featured == True).order_by(Product.total_sales.desc()).limit(8).all()
    return {"success": True, "data": [_product_list(p) for p in products]}

@router.get("/api/products/public/bestsellers")
def bestsellers(db: Session = Depends(get_db)):
    products = db.query(Product).filter(Product.product_status == "APPROVED").order_by(Product.total_sales.desc()).limit(8).all()
    return {"success": True, "data": [_product_list(p) for p in products]}

@router.get("/api/products/public/new-arrivals")
def new_arrivals(db: Session = Depends(get_db)):
    products = db.query(Product).filter(Product.product_status == "APPROVED").order_by(Product.created_at.desc()).limit(8).all()
    return {"success": True, "data": [_product_list(p) for p in products]}

@router.get("/api/products/public/categories")
def categories(db: Session = Depends(get_db)):
    cats = db.query(Category).filter(Category.parent_id == None, Category.is_active == True).all()
    return {"success": True, "data": [{"id": c.id, "categoryName": c.category_name, "categorySlug": c.category_slug, "categoryImage": c.category_image, "children": []} for c in cats]}

@router.get("/api/products/public/brands")
def brands(db: Session = Depends(get_db)):
    result = db.query(Product.brand).filter(Product.product_status == "APPROVED", Product.brand != None).distinct().all()
    return {"success": True, "data": [r[0] for r in result]}

@router.get("/api/products/public/{product_id}")
def get_product(product_id: int, db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p: raise HTTPException(404, "Product not found")
    p.view_count = (p.view_count or 0) + 1; db.commit()
    return {"success": True, "data": _product_full(p)}

# ===== VENDOR =====
@router.get("/api/vendor/dashboard")
def vendor_dashboard(current_user: dict = Depends(require_role("ROLE_VENDOR")), db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    return {"success": True, "data": {"totalProducts": db.query(Product).filter(Product.vendor_id == uid).count(), "activeQuotations": db.query(Quotation).filter(Quotation.vendor_id == uid, Quotation.status == "PENDING").count(), "completedOrders": db.query(Order).filter(Order.vendor_id == uid, Order.order_status == "DELIVERED").count(), "monthlyRevenue": float(db.query(func.coalesce(func.sum(Order.total_amount), 0)).filter(Order.vendor_id == uid, Order.order_status == "DELIVERED").scalar())}}

@router.get("/api/vendor/products")
def vendor_products(current_user: dict = Depends(require_role("ROLE_VENDOR")), page: int = 0, size: int = 20, db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    q = db.query(Product).filter(Product.vendor_id == uid).order_by(Product.created_at.desc())
    total = q.count(); products = q.offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [_product_list(p) for p in products], "totalElements": total, "totalPages": (total + size - 1) // size}}

@router.post("/api/vendor/products")
def create_product(req: ProductCreate, current_user: dict = Depends(require_role("ROLE_VENDOR")), db: Session = Depends(get_db)):
    slug = req.product_name.lower().replace(" ", "-").replace("'", "")[:80]
    p = Product(vendor_id=int(current_user["sub"]), product_name=req.product_name, product_slug=slug, short_description=req.short_description, full_description=req.full_description, category_id=req.category_id, brand=req.brand, sku=req.sku, unit=req.unit, minimum_order_quantity=req.minimum_order_quantity, base_price=req.base_price, discount_percentage=req.discount_percentage, gst_percentage=req.gst_percentage, shipping_charge=req.shipping_charge, stock_quantity=req.stock_quantity, thumbnail_image=req.thumbnail_image, specifications=req.specifications, tags=req.tags, product_status="APPROVED")
    db.add(p); db.commit(); db.refresh(p)
    return {"success": True, "message": "Product created", "data": _product_full(p)}

@router.get("/api/vendor/orders")
def vendor_orders(current_user: dict = Depends(require_role("ROLE_VENDOR")), page: int = 0, size: int = 10, db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    q = db.query(Order).filter(Order.vendor_id == uid).order_by(Order.created_at.desc())
    orders = q.offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [_order_resp(o) for o in orders], "totalPages": (q.count() + size - 1) // size}}

@router.patch("/api/vendor/orders/{order_id}/status")
def update_order_status(order_id: int, body: dict, current_user: dict = Depends(require_role("ROLE_VENDOR")), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id, Order.vendor_id == int(current_user["sub"])).first()
    if not order: raise HTTPException(404, "Order not found")
    order.order_status = body.get("orderStatus", order.order_status)
    if body.get("trackingId"): order.tracking_id = body["trackingId"]
    if order.order_status == "DELIVERED": order.payment_status = "PAID"
    db.commit()
    return {"success": True, "message": "Status updated", "data": _order_resp(order)}

# ===== BUYER =====
@router.get("/api/buyer/dashboard")
def buyer_dashboard(current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    return {"success": True, "data": {"totalEnquiries": db.query(Enquiry).filter(Enquiry.buyer_id == uid).count(), "activeOrders": db.query(Order).filter(Order.buyer_id == uid, Order.order_status.in_(["PROCESSING", "SHIPPED", "PACKED"])).count(), "completedOrders": db.query(Order).filter(Order.buyer_id == uid, Order.order_status == "DELIVERED").count(), "totalSpending": float(db.query(func.coalesce(func.sum(Order.total_amount), 0)).filter(Order.buyer_id == uid).scalar())}}

@router.post("/api/buyer/enquiries")
def create_enquiry(req: EnquiryCreate, current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    e = Enquiry(buyer_id=int(current_user["sub"]), product_name=req.productName, quantity=req.quantity, budget=req.budget, location=req.location, urgency=req.urgency, description=req.description)
    db.add(e); db.commit(); db.refresh(e)
    return {"success": True, "message": "Enquiry created", "data": {"id": e.id, "productName": e.product_name, "quantity": e.quantity, "status": e.status}}

@router.get("/api/buyer/enquiries")
def buyer_enquiries(current_user: dict = Depends(require_role("ROLE_BUYER")), page: int = 0, size: int = 10, db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    q = db.query(Enquiry).filter(Enquiry.buyer_id == uid).order_by(Enquiry.created_at.desc())
    items = q.offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [{"id": e.id, "productName": e.product_name, "quantity": e.quantity, "budget": float(e.budget) if e.budget else None, "location": e.location, "urgency": e.urgency, "status": e.status, "createdAt": str(e.created_at), "quotationCount": db.query(Quotation).filter(Quotation.enquiry_id == e.id).count()} for e in items], "totalPages": (q.count() + size - 1) // size}}

@router.get("/api/buyer/orders")
def buyer_orders(current_user: dict = Depends(require_role("ROLE_BUYER")), page: int = 0, size: int = 10, db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    q = db.query(Order).filter(Order.buyer_id == uid).order_by(Order.created_at.desc())
    orders = q.offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [_order_resp(o) for o in orders], "totalPages": (q.count() + size - 1) // size}}

@router.get("/api/buyer/cart")
def get_cart(current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    items = db.query(CartItem).filter(CartItem.user_id == int(current_user["sub"])).all()
    return {"success": True, "data": [{"id": i.id, "productId": i.product_id, "productName": i.product.product_name, "thumbnailImage": i.product.thumbnail_image, "price": i.product.final_price, "quantity": i.quantity, "availableStock": i.product.available_stock, "vendorName": i.product.vendor.company_name} for i in items]}

@router.post("/api/buyer/cart")
def add_to_cart(req: CartAdd, current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    existing = db.query(CartItem).filter(CartItem.user_id == uid, CartItem.product_id == req.productId).first()
    if existing:
        existing.quantity += req.quantity; db.commit()
    else:
        db.add(CartItem(user_id=uid, product_id=req.productId, quantity=req.quantity)); db.commit()
    return {"success": True, "message": "Added to cart"}

@router.delete("/api/buyer/cart/{item_id}")
def remove_cart(item_id: int, current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.user_id == int(current_user["sub"])).first()
    if item: db.delete(item); db.commit()
    return {"success": True, "message": "Removed"}

@router.get("/api/buyer/wishlist")
def get_wishlist(current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    items = db.query(Wishlist).filter(Wishlist.user_id == int(current_user["sub"])).all()
    return {"success": True, "data": [_product_list(i.product) for i in items]}

@router.post("/api/buyer/wishlist/{product_id}")
def add_wishlist(product_id: int, current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    if not db.query(Wishlist).filter(Wishlist.user_id == uid, Wishlist.product_id == product_id).first():
        db.add(Wishlist(user_id=uid, product_id=product_id)); db.commit()
    return {"success": True, "message": "Added to wishlist"}

@router.delete("/api/buyer/wishlist/{product_id}")
def remove_wishlist(product_id: int, current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    item = db.query(Wishlist).filter(Wishlist.user_id == int(current_user["sub"]), Wishlist.product_id == product_id).first()
    if item: db.delete(item); db.commit()
    return {"success": True, "message": "Removed"}

# ===== VENDOR ENQUIRIES & QUOTATIONS =====
@router.get("/api/vendor/enquiries")
def vendor_enquiries(current_user: dict = Depends(require_role("ROLE_VENDOR")), page: int = 0, size: int = 10, db: Session = Depends(get_db)):
    q = db.query(Enquiry).filter(Enquiry.status == "OPEN").order_by(Enquiry.created_at.desc())
    items = q.offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [{"id": e.id, "buyerName": e.buyer.name, "productName": e.product_name, "quantity": e.quantity, "budget": float(e.budget) if e.budget else None, "location": e.location, "urgency": e.urgency, "status": e.status, "createdAt": str(e.created_at)} for e in items], "totalPages": (q.count() + size - 1) // size}}

@router.post("/api/vendor/quotations")
def submit_quotation(req: QuotationCreate, current_user: dict = Depends(require_role("ROLE_VENDOR")), db: Session = Depends(get_db)):
    enquiry = db.query(Enquiry).filter(Enquiry.id == req.enquiryId).first()
    if not enquiry: raise HTTPException(404, "Enquiry not found")
    base = req.quotedPrice * enquiry.quantity
    gst_amt = base * req.gstPercentage / 100
    total = base + gst_amt + req.shippingCharge
    quot = Quotation(enquiry_id=req.enquiryId, vendor_id=int(current_user["sub"]), quoted_price=req.quotedPrice, delivery_days=req.deliveryDays, gst_percentage=req.gstPercentage, shipping_charge=req.shippingCharge, total_amount=round(total, 2), message=req.message)
    db.add(quot); db.commit()
    if enquiry.status == "OPEN": enquiry.status = "QUOTED"; db.commit()
    return {"success": True, "message": "Quotation submitted"}

@router.get("/api/vendor/quotations")
def vendor_quotations(current_user: dict = Depends(require_role("ROLE_VENDOR")), page: int = 0, size: int = 10, db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    q = db.query(Quotation).filter(Quotation.vendor_id == uid).order_by(Quotation.created_at.desc())
    items = q.offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [{"id": qt.id, "enquiryProductName": qt.enquiry.product_name, "enquiryQuantity": qt.enquiry.quantity, "quotedPrice": float(qt.quoted_price), "deliveryDays": qt.delivery_days, "totalAmount": float(qt.total_amount), "status": qt.status, "createdAt": str(qt.created_at)} for qt in items], "totalPages": (q.count() + size - 1) // size}}

@router.post("/api/buyer/quotations/{quot_id}/accept")
def accept_quotation(quot_id: int, current_user: dict = Depends(require_role("ROLE_BUYER")), db: Session = Depends(get_db)):
    quot = db.query(Quotation).filter(Quotation.id == quot_id).first()
    if not quot: raise HTTPException(404, "Quotation not found")
    quot.status = "ACCEPTED"; quot.enquiry.status = "CLOSED"
    order = Order(buyer_id=int(current_user["sub"]), vendor_id=quot.vendor_id, quotation_id=quot.id, total_amount=quot.total_amount)
    db.add(order); db.commit()
    return {"success": True, "message": "Quotation accepted, order created"}

@router.get("/api/quotations/enquiry/{enquiry_id}")
def enquiry_quotations(enquiry_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    quots = db.query(Quotation).filter(Quotation.enquiry_id == enquiry_id).order_by(Quotation.total_amount.asc()).all()
    return {"success": True, "data": [{"id": qt.id, "vendorName": qt.vendor.name, "vendorCompany": qt.vendor.company_name, "quotedPrice": float(qt.quoted_price), "deliveryDays": qt.delivery_days, "gstPercentage": float(qt.gst_percentage), "shippingCharge": float(qt.shipping_charge), "totalAmount": float(qt.total_amount), "message": qt.message, "status": qt.status, "vendorScore": 75.0, "createdAt": str(qt.created_at)} for qt in quots]}

@router.get("/api/recommendations/{enquiry_id}")
def recommendations(enquiry_id: int, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    vendors = db.query(User).filter(User.role == "ROLE_VENDOR", User.is_approved == True).all()
    recs = [{"vendorId": v.id, "vendorName": v.name, "companyName": v.company_name, "score": 75.0, "reliabilityScore": 80.0, "deliveryScore": 70.0} for v in vendors]
    return {"success": True, "data": recs}

# ===== ADMIN =====
@router.get("/api/admin/dashboard")
def admin_dashboard(current_user: dict = Depends(require_role("ROLE_ADMIN")), db: Session = Depends(get_db)):
    return {"success": True, "data": {"totalUsers": db.query(User).count(), "totalVendors": db.query(User).filter(User.role == "ROLE_VENDOR").count(), "totalBuyers": db.query(User).filter(User.role == "ROLE_BUYER").count(), "totalOrders": db.query(Order).count(), "activeEnquiries": db.query(Enquiry).filter(Enquiry.status == "OPEN").count(), "totalRevenue": float(db.query(func.coalesce(func.sum(Order.total_amount), 0)).filter(Order.order_status == "DELIVERED").scalar())}}

@router.get("/api/admin/users")
def admin_users(current_user: dict = Depends(require_role("ROLE_ADMIN")), page: int = 0, size: int = 20, db: Session = Depends(get_db)):
    q = db.query(User).order_by(User.created_at.desc())
    users = q.offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [{"id": u.id, "name": u.name, "email": u.email, "role": u.role, "companyName": u.company_name, "isActive": u.is_active, "isApproved": u.is_approved, "createdAt": str(u.created_at)} for u in users], "totalPages": (q.count() + size - 1) // size}}

@router.patch("/api/admin/users/{user_id}/approve")
def approve_user(user_id: int, current_user: dict = Depends(require_role("ROLE_ADMIN")), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: raise HTTPException(404, "User not found")
    user.is_approved = True; db.commit()
    return {"success": True, "message": "Approved"}

@router.patch("/api/admin/users/{user_id}/toggle")
def toggle_user(user_id: int, current_user: dict = Depends(require_role("ROLE_ADMIN")), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: raise HTTPException(404, "User not found")
    user.is_active = not user.is_active; db.commit()
    return {"success": True, "message": "Toggled"}

@router.get("/api/admin/orders")
def admin_orders(current_user: dict = Depends(require_role("ROLE_ADMIN")), page: int = 0, size: int = 10, db: Session = Depends(get_db)):
    q = db.query(Order).order_by(Order.created_at.desc())
    orders = q.offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [_order_resp(o) for o in orders], "totalPages": (q.count() + size - 1) // size}}

@router.get("/api/notifications")
def get_notifications(current_user: dict = Depends(get_current_user), page: int = 0, size: int = 20, db: Session = Depends(get_db)):
    uid = int(current_user["sub"])
    items = db.query(Notification).filter(Notification.user_id == uid).order_by(Notification.created_at.desc()).offset(page * size).limit(size).all()
    return {"success": True, "data": {"content": [{"id": n.id, "title": n.title, "message": n.message, "isRead": n.is_read, "createdAt": str(n.created_at)} for n in items]}}

@router.get("/api/notifications/unread-count")
def unread_count(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    count = db.query(Notification).filter(Notification.user_id == int(current_user["sub"]), Notification.is_read == False).count()
    return {"success": True, "data": count}

@router.post("/api/notifications/mark-read")
def mark_read(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(Notification.user_id == int(current_user["sub"]), Notification.is_read == False).update({"is_read": True})
    db.commit()
    return {"success": True, "message": "Marked as read"}

# ===== HELPERS =====
def _product_list(p):
    return {"id": p.id, "productName": p.product_name, "productSlug": p.product_slug, "shortDescription": p.short_description, "brand": p.brand, "categoryName": p.category.category_name if p.category else None, "vendorName": p.vendor.company_name or p.vendor.name if p.vendor else None, "basePrice": float(p.base_price), "finalPrice": p.final_price, "discountPercentage": float(p.discount_percentage or 0), "thumbnailImage": p.thumbnail_image, "availableStock": p.available_stock, "averageRating": p.average_rating or 0, "totalReviews": p.total_reviews or 0, "totalSales": p.total_sales or 0, "productStatus": p.product_status, "isFeatured": p.is_featured, "tags": p.tags}

def _product_full(p):
    d = _product_list(p)
    d.update({"vendorId": p.vendor_id, "vendorCompany": p.vendor.company_name if p.vendor else None, "fullDescription": p.full_description, "sku": p.sku, "unit": p.unit, "minimumOrderQuantity": p.minimum_order_quantity, "maximumOrderQuantity": p.maximum_order_quantity, "gstPercentage": float(p.gst_percentage or 18), "shippingCharge": float(p.shipping_charge or 0), "stockQuantity": p.stock_quantity, "viewCount": p.view_count or 0, "specifications": p.specifications, "images": [], "variants": [], "createdAt": str(p.created_at)})
    return d

def _order_resp(o):
    return {"id": o.id, "buyerId": o.buyer_id, "buyerName": o.buyer.name if o.buyer else None, "vendorId": o.vendor_id, "vendorName": o.vendor.company_name if o.vendor else None, "totalAmount": float(o.total_amount), "paymentStatus": o.payment_status, "orderStatus": o.order_status, "trackingId": o.tracking_id, "createdAt": str(o.created_at), "items": []}
