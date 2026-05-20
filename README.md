# 🌿 Nectar Agrow - Smart Multi-Vendor Procurement & Commerce Platform

**Production-grade AI-powered B2B Grocery Procurement & Trading Platform**

## 🏗️ Architecture

```
┌──────────────────┐     ┌──────────────────────┐     ┌────────────────┐
│    Frontend      │────▶│      Backend         │────▶│  PostgreSQL    │
│  React + Vite    │     │    Spring Boot       │     │                │
│  TailwindCSS     │     │                      │     └────────────────┘
│  Redux Toolkit   │     │  JWT Auth            │
│  Recharts        │     │  AI Vendor Scoring   │
└──────────────────┘     │  Procurement Engine  │
                         └──────────────────────┘
```

## 📋 Platform Overview

A **B2B multi-vendor procurement ecosystem** where:

- **Buyers** post procurement requirements (enquiries/RFQs)
- **Vendors** submit competitive quotations with pricing & delivery terms
- **AI Engine** scores and recommends best vendors
- **Admin** manages the entire platform, users, and procurement workflow
- Automatic GST calculation, shipping charges, and total amount computation
- Real-time order tracking with status updates

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| JWT Authentication | Secure login with role-based access control |
| AI Vendor Scoring | Weighted algorithm: Reliability + Acceptance Rate + Stock |
| Multi-Vendor Quotations | Compare quotes from multiple vendors |
| Order Tracking | Real-time status: Pending → Processing → Packed → Shipped → Delivered |
| GST & Tax Calculation | Automatic GST, shipping, and total computation |
| Analytics Dashboards | Role-specific charts and KPIs |
| Notification System | Real-time notifications for all events |
| Responsive UI | Mobile-first design with glassmorphism |

## 🎯 Roles & Permissions

| Role | Access |
|------|--------|
| **Admin** | Full platform control, user management, all data visible |
| **Vendor** | Product CRUD, quotation submission, order fulfillment |
| **Buyer** | Enquiry creation, quotation comparison, order tracking |

## 🤖 AI Vendor Recommendation Engine

```
Scoring Algorithm:
├── Reliability Score (40%) → Delivered Orders / Total Orders
├── Acceptance Rate (35%) → Accepted Quotations / Total Quotations
└── Stock Availability (25%) → Product Count normalized

Final Score = (Reliability × 0.4) + (Acceptance × 0.35) + (Stock × 0.25)
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS, Redux Toolkit, React Router, Recharts |
| Backend | Spring Boot 3.2, Spring Security, Spring Data JPA |
| Database | PostgreSQL 16 |
| Auth | JWT (jjwt), BCrypt password hashing |
| API Docs | Swagger/OpenAPI (SpringDoc) |
| Deployment | Docker, Docker Compose |
| Image Upload | Cloudinary |

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Node.js 20+
- PostgreSQL 16
- Maven 3.9+

### Option 1: Docker (Recommended)

```bash
docker-compose up --build
```

Access:
- Frontend: http://localhost
- Backend API: http://localhost:8080
- Swagger Docs: http://localhost:8080/swagger-ui.html

### Option 2: Local Development

**Database:**
```bash
createdb nectaragrow
psql -d nectaragrow -f database/schema.sql
```

**Backend:**
```bash
cd backend
mvn spring-boot:run
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 👤 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nectaragrow.com | Admin@123 |
| Vendor | vendor@test.com | Vendor@123 |
| Buyer | buyer@test.com | Buyer@123 |

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Products (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products/public` | List products (search, filter, paginate) |
| GET | `/api/products/public/{id}` | Product detail |
| GET | `/api/products/public/categories` | Category list |

### Buyer APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/buyer/dashboard` | Dashboard stats |
| POST | `/api/buyer/enquiries` | Create enquiry |
| GET | `/api/buyer/enquiries` | My enquiries |
| GET | `/api/buyer/orders` | My orders |
| POST | `/api/buyer/quotations/{id}/accept` | Accept quotation |

### Vendor APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vendor/dashboard` | Dashboard stats |
| GET/POST | `/api/vendor/products` | Product CRUD |
| PUT | `/api/vendor/products/{id}` | Update product |
| DELETE | `/api/vendor/products/{id}` | Delete product |
| GET | `/api/vendor/enquiries` | Open enquiries |
| POST | `/api/vendor/quotations` | Submit quotation |
| GET | `/api/vendor/quotations` | My quotations |
| GET | `/api/vendor/orders` | My orders |
| PATCH | `/api/vendor/orders/{id}/status` | Update order status |

### Admin APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Platform stats |
| GET | `/api/admin/users` | All users |
| PATCH | `/api/admin/users/{id}/approve` | Approve vendor |
| PATCH | `/api/admin/users/{id}/toggle` | Block/unblock user |
| GET | `/api/admin/orders` | All orders |
| GET | `/api/admin/enquiries` | All enquiries |

### AI Recommendations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recommendations/{enquiryId}` | Vendor recommendations |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | User notifications |
| GET | `/api/notifications/unread-count` | Unread count |
| POST | `/api/notifications/mark-read` | Mark all read |

## 📁 Project Structure

```
Samrat/
├── backend/
│   ├── src/main/java/com/nectaragrow/
│   │   ├── controller/       # REST Controllers
│   │   ├── service/          # Business Logic
│   │   ├── repository/       # Data Access
│   │   ├── entity/           # JPA Entities
│   │   ├── dto/              # Data Transfer Objects
│   │   ├── security/         # JWT Auth
│   │   ├── config/           # Security, CORS, Seeder
│   │   └── exception/        # Global Error Handling
│   ├── src/main/resources/
│   │   └── application.yml
│   ├── pom.xml
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/              # Axios client
│   │   ├── components/       # Layout components
│   │   ├── pages/
│   │   │   ├── admin/        # Admin dashboard, users, orders
│   │   │   ├── vendor/       # Vendor dashboard, products, quotations
│   │   │   └── buyer/        # Buyer dashboard, enquiries, orders
│   │   ├── store/            # Redux store & slices
│   │   └── App.jsx           # Router configuration
│   ├── package.json
│   └── Dockerfile
├── database/
│   └── schema.sql
├── docs/
├── screenshots/
├── docker-compose.yml
└── README.md
```

## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy dist/ to Vercel
# Set VITE_API_URL environment variable
```

### Backend → Render/Railway
```bash
# Connect GitHub repo
# Set environment variables:
# DATABASE_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, CORS_ORIGINS
```

### Database → Supabase/Neon
```bash
# Create PostgreSQL instance
# Run database/schema.sql
# Update backend DATABASE_URL
```

## 🔒 Security

- JWT token-based authentication
- BCrypt password hashing
- Role-based access control (RBAC)
- CORS configuration
- Input validation on all endpoints
- SQL injection prevention via JPA
- Protected routes on frontend

## 📊 Procurement Workflow

```
1. Buyer creates Enquiry (product, quantity, budget, urgency)
2. All vendors get notified
3. Vendors submit quotations (price, delivery, GST, shipping)
4. AI scores vendors and recommends best options
5. Buyer compares quotations side-by-side
6. Buyer accepts best quotation → Order created automatically
7. Vendor processes order → Updates status
8. Buyer tracks delivery in real-time
```

## 🎨 UI Features

- Responsive design (mobile + desktop)
- Glassmorphism cards
- Gradient accents
- Loading skeletons
- Toast notifications
- Modal dialogs
- Data tables with actions
- Progress trackers
- Charts and analytics

---

**Built with ❤️ by Nectar Agrow Trading Corporation**
