# API Documentation

## Base URL
- Local: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

## Authentication
All protected endpoints require `Authorization: Bearer <token>` header.

## Standard Response Format
```json
{
  "success": true,
  "message": "Success",
  "data": { ... }
}
```

## Error Response
```json
{
  "success": false,
  "message": "Error description",
  "data": null
}
```

---

## Auth Endpoints

### POST /api/auth/register
Register a new user.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Pass@123",
  "role": "ROLE_BUYER",
  "phone": "9876543210",
  "companyName": "Acme Corp"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOi...",
    "role": "ROLE_BUYER",
    "name": "John Doe",
    "email": "john@example.com",
    "userId": 1
  }
}
```

### POST /api/auth/login
**Request:**
```json
{
  "email": "john@example.com",
  "password": "Pass@123"
}
```

### GET /api/auth/me
Get current authenticated user profile.

---

## Product Endpoints

### GET /api/products/public?search=rice&category=Grains&page=0&size=12
List products with search, filter, and pagination.

### POST /api/vendor/products
Create product (Vendor only).

**Request:**
```json
{
  "name": "Basmati Rice Premium",
  "description": "Long grain aged basmati",
  "category": "Grains",
  "price": 320.00,
  "stock": 500,
  "imageUrl": "https://..."
}
```

---

## Enquiry Endpoints

### POST /api/buyer/enquiries
Create procurement enquiry (Buyer only).

**Request:**
```json
{
  "productName": "Basmati Rice",
  "quantity": 500,
  "budget": 160000,
  "location": "Mumbai",
  "urgency": "HIGH",
  "description": "Need premium quality"
}
```

---

## Quotation Endpoints

### POST /api/vendor/quotations
Submit quotation for an enquiry (Vendor only).

**Request:**
```json
{
  "enquiryId": 1,
  "quotedPrice": 310.00,
  "deliveryDays": 5,
  "gstPercentage": 18.00,
  "shippingCharge": 2000,
  "message": "Best quality guaranteed"
}
```

### POST /api/buyer/quotations/{id}/accept
Accept a quotation (creates order automatically).

---

## Order Endpoints

### PATCH /api/vendor/orders/{id}/status
Update order status (Vendor only).

**Request:**
```json
{
  "orderStatus": "SHIPPED",
  "trackingId": "TRK123456"
}
```

**Valid statuses:** PENDING, PROCESSING, PACKED, SHIPPED, DELIVERED, CANCELLED

---

## AI Recommendations

### GET /api/recommendations/{enquiryId}
Get AI-scored vendor recommendations.

**Response:**
```json
{
  "data": [
    {
      "vendorId": 2,
      "vendorName": "Fresh Supplies",
      "companyName": "Fresh Supplies Pvt Ltd",
      "score": 78.5,
      "priceScore": 80.0,
      "deliveryScore": 90.0,
      "reliabilityScore": 75.0,
      "stockScore": 60.0
    }
  ]
}
```
