from sqlalchemy.orm import Session
from app.models.models import User, Category, Product
from app.core.security import hash_password

def seed_database(db: Session):
    if db.query(User).count() > 0:
        return

    # Users
    users = [
        User(name="Super Admin", email="admin@nectaragrow.com", password=hash_password("Admin@123"), role="ROLE_ADMIN", company_name="Nectar Agrow Trading Corp", is_active=True, is_approved=True),
        User(name="Fresh Supplies", email="vendor@test.com", password=hash_password("Vendor@123"), role="ROLE_VENDOR", company_name="Fresh Supplies Pvt Ltd", phone="9876543210", is_active=True, is_approved=True),
        User(name="Organic Farms", email="vendor2@test.com", password=hash_password("Vendor@123"), role="ROLE_VENDOR", company_name="Organic Farms India", phone="9876543212", is_active=True, is_approved=True),
        User(name="Rahul Sharma", email="buyer@test.com", password=hash_password("Buyer@123"), role="ROLE_BUYER", company_name="Metro Retail Corp", phone="9876543211", is_active=True, is_approved=True),
    ]
    db.add_all(users)
    db.commit()

    # Categories
    cats = [
        Category(category_name="Grains & Cereals", category_slug="grains-cereals", category_image="https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200"),
        Category(category_name="Spices & Masala", category_slug="spices-masala", category_image="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=200"),
        Category(category_name="Oils & Ghee", category_slug="oils-ghee", category_image="https://images.unsplash.com/photo-1474979266404-7f28db3f3248?w=200"),
        Category(category_name="Pulses & Lentils", category_slug="pulses-lentils", category_image="https://images.unsplash.com/photo-1613758947307-f3b8f5d80711?w=200"),
        Category(category_name="Dry Fruits & Nuts", category_slug="dry-fruits", category_image="https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=200"),
        Category(category_name="Dairy & Beverages", category_slug="dairy-beverages", category_image="https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200"),
    ]
    db.add_all(cats)
    db.commit()

    v1 = db.query(User).filter(User.email == "vendor@test.com").first()
    v2 = db.query(User).filter(User.email == "vendor2@test.com").first()
    c1 = db.query(Category).filter(Category.category_slug == "grains-cereals").first()
    c2 = db.query(Category).filter(Category.category_slug == "spices-masala").first()
    c3 = db.query(Category).filter(Category.category_slug == "oils-ghee").first()
    c4 = db.query(Category).filter(Category.category_slug == "pulses-lentils").first()
    c5 = db.query(Category).filter(Category.category_slug == "dry-fruits").first()

    products = [
        Product(vendor_id=v1.id, product_name="Premium Basmati Rice 5kg", product_slug="premium-basmati-rice-5kg", short_description="Aged long-grain basmati rice, perfect for biryani", category_id=c1.id, brand="India Gate", base_price=450, discount_percentage=12, stock_quantity=500, is_featured=True, thumbnail_image="https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600", tags="rice,basmati,premium", specifications='{"Grain Length":"8mm+","Aging":"2 Years","Weight":"5 kg"}'),
        Product(vendor_id=v1.id, product_name="Sona Masoori Rice 10kg", product_slug="sona-masoori-rice-10kg", short_description="Lightweight everyday rice for south Indian dishes", category_id=c1.id, brand="Daawat", base_price=620, discount_percentage=8, stock_quantity=350, is_featured=True, thumbnail_image="https://images.unsplash.com/photo-1536304993881-460e32f50f76?w=600", tags="rice,sona masoori,daily"),
        Product(vendor_id=v1.id, product_name="Organic Turmeric Powder 500g", product_slug="organic-turmeric-powder", short_description="100% organic turmeric with 5% curcumin", category_id=c2.id, brand="Organic India", base_price=180, discount_percentage=15, stock_quantity=300, is_featured=True, thumbnail_image="https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600", tags="turmeric,organic,spices"),
        Product(vendor_id=v2.id, product_name="Kashmir Red Chilli Powder 250g", product_slug="kashmir-red-chilli", short_description="Premium Kashmiri chilli for rich color", category_id=c2.id, brand="Everest", base_price=145, discount_percentage=10, stock_quantity=400, is_featured=True, thumbnail_image="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600", tags="chilli,kashmiri,spices"),
        Product(vendor_id=v1.id, product_name="Cold Pressed Coconut Oil 1L", product_slug="cold-pressed-coconut-oil", short_description="Virgin cold-pressed coconut oil", category_id=c3.id, brand="KLF Nirmal", base_price=320, discount_percentage=0, stock_quantity=200, is_featured=True, thumbnail_image="https://images.unsplash.com/photo-1474979266404-7f28db3f3248?w=600", tags="coconut oil,cold pressed"),
        Product(vendor_id=v2.id, product_name="Extra Virgin Olive Oil 500ml", product_slug="extra-virgin-olive-oil", short_description="Imported Italian extra virgin olive oil", category_id=c3.id, brand="Figaro", base_price=550, discount_percentage=20, stock_quantity=150, is_featured=True, thumbnail_image="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600", tags="olive oil,italian,healthy"),
        Product(vendor_id=v1.id, product_name="Pure Desi Ghee 1kg", product_slug="pure-desi-ghee-1kg", short_description="Traditional cow ghee from fresh cream", category_id=c3.id, brand="Amul", base_price=680, discount_percentage=5, stock_quantity=180, is_featured=True, thumbnail_image="https://images.unsplash.com/photo-1631209121750-a9f656d1cae2?w=600", tags="ghee,desi,amul,pure"),
        Product(vendor_id=v1.id, product_name="Toor Dal Premium 1kg", product_slug="toor-dal-premium", short_description="Polished toor dal, cooks fast", category_id=c4.id, brand="Tata Sampann", base_price=165, discount_percentage=8, stock_quantity=400, thumbnail_image="https://images.unsplash.com/photo-1613758947307-f3b8f5d80711?w=600", tags="toor dal,pulses,protein"),
        Product(vendor_id=v1.id, product_name="California Almonds 500g", product_slug="california-almonds-500g", short_description="Premium California almonds, rich in Vitamin E", category_id=c5.id, brand="Happilo", base_price=450, discount_percentage=18, stock_quantity=200, is_featured=True, thumbnail_image="https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600", tags="almonds,dry fruits,healthy"),
        Product(vendor_id=v2.id, product_name="Premium Cashews W320 1kg", product_slug="premium-cashews-w320", short_description="Whole cashew nuts grade W320", category_id=c5.id, brand="Nutraj", base_price=890, discount_percentage=12, stock_quantity=120, thumbnail_image="https://images.unsplash.com/photo-1563292769-4e05b684851a?w=600", tags="cashews,kaju,premium"),
    ]
    db.add_all(products)
    db.commit()
    print(f"Seeded {len(users)} users, {len(cats)} categories, {len(products)} products")
