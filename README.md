# 🐻 Cuddle & Co. — Premium Teddy Bear E-Commerce

A complete, production-ready e-commerce website for selling teddy bears online.

---

## 📁 Project Structure

```
cuddle-co/
├── index.html              ← Complete frontend (single-file SPA)
├── server.js               ← Express entry point
├── package.json
├── .env.example            ← Copy to .env and fill in values
├── models/
│   ├── User.js             ← User schema (bcrypt, JWT)
│   ├── Product.js          ← Product schema (search index, virtuals)
│   ├── Category.js         ← Category schema
│   ├── Order.js            ← Order schema (auto order number)
│   └── ReviewWishlist.js   ← Review + Wishlist schemas
├── routes/
│   ├── auth.js             ← Register, login, forgot/reset password
│   ├── products.js         ← CRUD + search + filter
│   ├── categories.js       ← Category CRUD
│   ├── orders.js           ← Place orders, track, admin stats
│   ├── reviews.js          ← Product reviews
│   ├── wishlist.js         ← Toggle wishlist
│   ├── users.js            ← Profile, addresses, admin user list
│   └── upload.js           ← Cloudinary image upload
├── middleware/
│   └── auth.js             ← protect, adminOnly, optionalAuth
└── seed/
    └── seed.js             ← Seed DB with 12 products, categories, users
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+ (local or Atlas)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd cuddle-co
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, Cloudinary keys, etc.
```

### 3. Seed the Database

```bash
npm run seed
# Creates: 5 categories, 12 products, 1 admin, 1 sample user
# Admin: admin@cuddleandco.in / Admin@1234
# User:  priya@example.com    / Test@1234
```

### 4. Start the Server

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Open `http://localhost:5000` in your browser.

---

## 🔌 REST API Reference

All endpoints are prefixed with `/api`.

### Auth

| Method | Endpoint                    | Auth | Description             |
|--------|-----------------------------|------|-------------------------|
| POST   | /auth/register              | –    | Create account          |
| POST   | /auth/login                 | –    | Login → JWT             |
| POST   | /auth/logout                | –    | Clear cookie            |
| GET    | /auth/me                    | ✅   | Current user            |
| POST   | /auth/forgot-password       | –    | Send reset email        |
| PATCH  | /auth/reset-password/:token | –    | Reset with token        |
| PATCH  | /auth/update-password       | ✅   | Change password         |

### Products

| Method | Endpoint                    | Auth  | Description                  |
|--------|-----------------------------|-------|------------------------------|
| GET    | /products                   | –     | List (filter/sort/paginate)  |
| GET    | /products/featured          | –     | Featured products            |
| GET    | /products/bestsellers       | –     | Best sellers                 |
| GET    | /products/:id               | –     | Single product               |
| GET    | /products/slug/:slug        | –     | By SEO slug                  |
| POST   | /products                   | Admin | Create product               |
| PATCH  | /products/:id               | Admin | Update product               |
| DELETE | /products/:id               | Admin | Soft delete                  |

**Query params for GET /products:**
- `category` — Category ObjectId
- `minPrice`, `maxPrice` — Price range
- `rating` — Minimum avg rating
- `search` — Full-text search
- `badge` — new | sale | bestseller | popular
- `featured` — true | false
- `sort` — MongoDB sort string (e.g. `-price`, `avgRating`)
- `page`, `limit` — Pagination

### Orders

| Method | Endpoint                 | Auth  | Description             |
|--------|--------------------------|-------|-------------------------|
| POST   | /orders                  | ✅    | Place new order         |
| GET    | /orders/my               | ✅    | User's order history    |
| GET    | /orders/:id              | ✅    | Single order            |
| PATCH  | /orders/:id/cancel       | ✅    | Cancel order            |
| GET    | /orders                  | Admin | All orders              |
| PATCH  | /orders/:id/status       | Admin | Update order status     |
| GET    | /orders/admin/stats      | Admin | Revenue & status stats  |

### Reviews

| Method | Endpoint               | Auth | Description          |
|--------|------------------------|------|----------------------|
| GET    | /reviews/:productId    | –    | Get product reviews  |
| POST   | /reviews/:productId    | ✅   | Submit review        |
| DELETE | /reviews/:id           | ✅   | Delete own review    |

### Wishlist

| Method | Endpoint                     | Auth | Description         |
|--------|------------------------------|------|---------------------|
| GET    | /wishlist                    | ✅   | Get wishlist        |
| POST   | /wishlist/toggle/:productId  | ✅   | Add/remove item     |

---

## 🎨 Frontend Pages

| Page                | Route (SPA)   | Description                         |
|---------------------|---------------|-------------------------------------|
| Home                | #home         | Hero, featured, bestsellers, testimonials |
| Shop                | #shop         | Browse all bears with filters       |
| Product Detail      | #product      | Gallery, add to cart, reviews       |
| Shopping Cart       | #cart         | Manage cart, promo codes            |
| Checkout            | #checkout     | Address + payment form              |
| Order Confirmation  | #confirmation | Success screen with order number    |
| Login               | #login        | JWT authentication                  |
| Register            | #register     | Create account                      |
| User Profile        | #profile      | Orders, wishlist, addresses         |
| About Us            | #about        | Story, values, team                 |
| Contact Us          | #contact      | Contact form + info                 |
| Admin Dashboard     | #admin        | Stats, orders, products, users      |

---

## 🗄️ MongoDB Schemas

### User
- firstName, lastName, email (unique), password (hashed)
- role: user | admin
- addresses: array of address objects
- isActive, isVerified, newsletterSubscribed
- resetPasswordToken/Expires

### Product
- name, slug (SEO), description, shortDesc
- category (ref), images[], emoji
- price, salePrice, costPrice, sku
- stock, lowStockThreshold, sizes[], colors[]
- badge, isFeatured, isActive, isPersonalizable
- avgRating, numReviews, totalSold (denormalized)
- Full-text search index on name + description + tags

### Order
- Auto-generated orderNumber (CC-2025-XXXX)
- items[] with product ref, price snapshot, qty, size, color
- shippingAddress, paymentMethod, paymentStatus
- subtotal, shippingCost, tax, discount, total
- status: pending → confirmed → processing → packed → shipped → delivered
- trackingNumber, estimatedDelivery, deliveredAt

### Review
- One review per user per product (compound unique index)
- rating, title, body, isVerifiedPurchase
- Auto-recalculates product.avgRating + numReviews on save/delete

### Category
- name, slug, emoji, parent (for sub-categories), sortOrder

### Wishlist
- One document per user, products[] array

---

## 🚢 Deployment

### Render / Railway / Heroku

```bash
# Set environment variables in dashboard, then:
git push heroku main
heroku run npm run seed
```

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

### MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Whitelist your server IP (or 0.0.0.0/0 for all)
3. Set `MONGODB_URI=mongodb+srv://...` in your environment

---

## 🔐 Security Features
- Helmet.js — HTTP security headers
- bcryptjs — Password hashing (salt rounds: 12)
- JWT — Stateless auth with HttpOnly cookies
- express-rate-limit — Brute force protection
- express-mongo-sanitize — NoSQL injection prevention
- xss-clean — XSS protection
- CORS configured with allowed origins

---

## 📦 Tech Stack

| Layer      | Technology                      |
|------------|---------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JS         |
| Backend    | Node.js, Express 4              |
| Database   | MongoDB with Mongoose ODM       |
| Auth       | JWT + bcrypt                    |
| Images     | Cloudinary                      |
| Payments   | Stripe (ready to integrate)     |
| Deployment | Render / Railway / Heroku       |

---

*Made with 🧸 and lots of ❤️ by Cuddle & Co.*
