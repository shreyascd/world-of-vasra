# 👑 World of Vasra — Luxury E-Commerce Platform

> *"Where Quality Is Felt, Not Told."*

![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![NodeJS](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-Proprietary-gold?style=for-the-badge)

**World of Vasra** is an ultra-premium, full-stack luxury fashion e-commerce platform built with React, Vite, Node.js, Express, and SQLite. Featuring a bespoke dark & metallic gold glassmorphism aesthetic, seamless shopping experience, custom contact-to-buy modal, and complete admin moderation suite.

---

## 🌟 Key Features

### 🛍️ Customer Storefront
- **Ultra-Luxury Aesthetic**: Curated dark theme (`#080808`), metallic gold accents (`#C9A441`), glassmorphism cards, and grain background overlays.
- **Global Dynamic Search**: Debounced live auto-suggestions with highlighted text matching and instant navigation.
- **Product Catalog & Filters**: Category filters, price sorting, real-time stock badges, and interactive size/color selection.
- **Wishlist & Cart Synchronization**: Real-time cross-device persistence with automatic sync when logging in.
- **Bespoke "To Buy — Kindly Contact" Modal**: Ultra-luxury poster-styled popup modal triggered when buyers click "Buy Now", displaying direct contact options:
  - ✉️ **Email**: `vasra0618@gmail.com` *(Clickable + One-click copy)*
  - 📞 **Phone**: `6360278269` *(Clickable call link + One-click copy)*
  - 👤 **Owner**: `vinay ambi` *(One-click copy)*

### 🔐 Authentication & Security
- **Dual Login Modes**: Standard Email/Password login + passwordless **6-digit OTP verification**.
- **JWT Session Persistence**: Secure JSON Web Tokens stored with auto-verification on app boot (`checkAuth()`).
- **CSRF & Origin Protection**: Custom origin verification middleware for state-changing endpoints.
- **Rate Limiting**: IP-based rate limiting on authentication and sensitive API endpoints.

### 🛡️ Admin Management Command Center (`/admin`)
- **Executive Analytics Dashboard**: Real-time store statistics (Total Products, Orders, Revenue, Pending Orders).
- **Product Management**: Full CRUD operations for products, custom pricing, sale prices, multi-image file uploads, stock levels, sizes, and active toggles.
- **Order Moderation**: Inspect customer orders, filter by status (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`), and update fulfillment statuses.
- **Customer Directory**: Customer profiles, order counts, and total lifetime spend analytics.
- **Review Moderation**: Approve or hide customer product reviews.
- **Coupon Manager**: Create percentage or flat-discount promo codes with order minimums, max discount caps, and usage limits.
- **Store Settings**: Toggle guest checkout, store reviews, tax display, currency, and store notifications.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 + Vite 8
- **Routing**: React Router DOM (v6)
- **State Management**: Zustand (with local storage persistence middleware)
- **Styling**: Custom Vanilla CSS Design Tokens (No Tailwind dependency)
- **Icons**: Bootstrap Icons (v1.10)
- **Typography**: Google Fonts (*Cormorant Garamond* & *DM Sans*)
- **Notifications**: `react-hot-toast`

### Backend
- **Runtime**: Node.js
- **Web Framework**: Express.js
- **Database Engine**: SQLite 3 via `better-sqlite3` (WAL mode enabled)
- **Security & Auth**: `bcryptjs`, `jsonwebtoken` (JWT)
- **File Uploads**: `multer`
- **Security Middleware**: `express-rate-limit`, CORS origin guard

---

## 📂 Project Directory Architecture

```
project_vasra/
├── index.html                # Main SPA HTML Entry Point
├── package.json              # Project Dependencies & Scripts
├── README.md                 # Platform Overview & Setup Guide
├── DATABASE.md               # Detailed Database Architecture Documentation
├── src/
│   ├── main.jsx              # React Entry & Mount Point
│   ├── App.jsx               # Main App Component, Router & Global Modals
│   ├── index.css             # Main Design Tokens & CSS Utilities
│   ├── components/
│   │   ├── common/
│   │   │   ├── BackToTop.jsx
│   │   │   ├── BuyContactModal.jsx      # Poster "Kindly Contact to Buy" Popup
│   │   │   ├── BuyContactModal.css
│   │   │   ├── ProductCard.jsx          # Reusable Product Card
│   │   │   ├── SizeGuide.jsx
│   │   │   └── SkeletonCard.jsx
│   │   ├── home/
│   │   │   └── BannerCarousel.jsx       # Hero Promotion Banner
│   │   ├── layout/
│   │   │   ├── Navbar.jsx               # Header, Mega-menu & Search Overlay
│   │   │   ├── Navbar.css
│   │   │   └── Footer.jsx
│   │   └── products/
│   │       ├── ProductGallery.jsx
│   │       ├── RecentlyViewed.jsx
│   │       ├── ReviewsSection.jsx
│   │       └── SidebarFilter.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── ProductsPage.jsx
│   │   ├── ProductDetailPage.jsx
│   │   ├── CartPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── WishlistPage.jsx
│   │   ├── account/                   # Customer Account Hub
│   │   │   ├── AccountLayout.jsx
│   │   │   └── ProfilePage.jsx
│   │   └── admin/                     # Admin Management Command Center
│   │       ├── AdminLayout.jsx
│   │       ├── AdminDashboard.jsx
│   │       ├── AdminProducts.jsx
│   │       ├── AdminOrders.jsx
│   │       ├── AdminCustomers.jsx
│   │       ├── AdminCoupons.jsx
│   │       ├── AdminReviews.jsx
│   │       ├── AdminContacts.jsx
│   │       └── AdminSettings.jsx
│   ├── store/                         # Zustand State Stores
│   │   ├── useAuthStore.js
│   │   ├── useBuyModalStore.js
│   │   ├── useCartStore.js
│   │   ├── useRecentStore.js
│   │   ├── useSearchStore.js
│   │   └── useWishlistStore.js
│   └── utils/
│       └── api.js                     # Centralized API Fetch Utility
└── server/
    ├── vasra.db                       # SQLite Database File
    ├── uploads/                       # Uploaded Image Assets
    └── src/
        ├── index.js                   # Express Server Entry Point
        ├── config/
        │   └── database.js            # SQLite Connection & Table Schema Setup
        ├── middleware/
        │   └── auth.js                # JWT & Admin Verification Middleware
        └── routes/                    # Express API Routes
            ├── admin.js
            ├── auth.js
            ├── cart.js
            ├── categories.js
            ├── contact.js
            ├── coupons.js
            ├── orders.js
            ├── products.js
            ├── reviews.js
            ├── upload.js
            └── wishlists.js
```

---

## ⚡ Quick Start Guide

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### 1. Installation
Clone the repository and install dependencies:

```bash
# Install frontend & server dependencies
npm install
```

### 2. Running Development Servers
Start both the Express API backend and Vite dev server:

**Terminal 1 — Backend Server** (Port `3001`):
```bash
npm run dev
```

**Terminal 2 — Frontend Dev Server** (Port `5173`):
```bash
npm run dev
```

- Storefront: `http://localhost:5173/`
- Backend API Health: `http://localhost:3001/api/health`

---

## 🎨 Design System & Color Palette Tokens

```css
:root {
  /* Brand Luxury Gold */
  --gold:         #C9A441;
  --gold-light:   #E2C06A;
  --gold-dark:    #9A7820;
  --gold-glow:    rgba(201,164,65,.18);
  --gold-glass:   rgba(201,164,65,.08);
  --border-gold:  rgba(201,164,65,.25);

  /* Typography / Silver */
  --silver:       #D4D4D4;
  --silver-mid:   #999999;
  --silver-dark:  #666666;

  /* Dark Glass Surfaces */
  --black:        #080808;
  --surface-0:    #0d0d0d;
  --surface-1:    #141414;
  --surface-2:    #1c1c1c;
  --surface-3:    #242424;
  --border:       rgba(255,255,255,.07);
  --glass-bg:     rgba(20,20,20,.55);
  --glass-border: rgba(255,255,255,.09);

  /* System Status Colors */
  --green:        #4CAF50;
  --red:          #ff6b6b;
  --amber:        #f0a744;
  --teal:         #38bdf8;
}
```

---

## 🗄️ Database Documentation

For exhaustive table definitions, foreign key relationships, ERD diagrams, and indexes, refer to the database documentation:
👉 **[DATABASE.md](./DATABASE.md)**

---

## 🐙 GitHub Repository Setup & Push Guide

To push this codebase to your GitHub account:

### Option A: Using GitHub CLI (`gh`)
```bash
# Navigate to project directory
cd c:\Users\Windows\Documents\project_vasra

# Initialize git repository (if not already initialized)
git init

# Stage all files
git add .

# Create initial commit
git commit -m "feat: initial release of World of Vasra luxury e-commerce platform"

# Create repository on GitHub and push automatically
gh repo create world-of-vasra --public --source=. --remote=origin --push
```

### Option B: Using Standard Git Commands
1. Go to [GitHub New Repository](https://github.com/new) and create a repository named **`world-of-vasra`**.
2. Run the following commands in your terminal:

```bash
cd c:\Users\Windows\Documents\project_vasra
git init
git add .
git commit -m "feat: initial release of World of Vasra luxury e-commerce platform"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/world-of-vasra.git
git push -u origin main
```

---

## 📄 License

Copyright © 2026 **World of Vasra**. All rights reserved.

