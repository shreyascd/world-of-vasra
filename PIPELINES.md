# ⚙️ World of Vasra — End-to-End System Pipelines Architecture

Welcome to the comprehensive **System Pipelines Architecture Documentation** for **World of Vasra**. This document details the flow of data, state transformations, API endpoints, database operations, and user interactions across all 7 core system pipelines of the application.

---

## 📑 System Pipelines Overview

```mermaid
flowchart TD
    A[Client User / Admin Interface] --> B[Zustand Stores / API Client]
    B --> C[Express API Middleware & Rate Limiters]
    C --> D[Authentication & Role Guard]
    D --> E[Route Handlers & Controllers]
    E --> F[SQLite Database / File Storage]
```

1. [Authentication & Session Pipeline](#1-authentication--session-pipeline)
2. [Product Catalog & Live Search Pipeline](#2-product-catalog--live-search-pipeline)
3. [Contact-to-Buy & Order Fulfillment Pipeline](#3-contact-to-buy--order-fulfillment-pipeline)
4. [Wishlist Synchronization Pipeline](#4-wishlist-synchronization-pipeline)
5. [Reviews & Rating Recalculation Pipeline](#5-reviews--rating-recalculation-pipeline)
6. [Admin Management & Analytics Pipeline](#6-admin-management--analytics-pipeline)
7. [Security & CSRF Protection Pipeline](#7-security--csrf-protection-pipeline)

---

## 1. Authentication & Session Pipeline

Handles user registration, dual login methods (Email/Password & OTP), session persistence, and logout state purges.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React / LoginPage
    participant Store as useAuthStore
    participant API as Express /api/auth
    participant DB as SQLite (users & otps)

    alt Email / Password Login
        User->>Frontend: Enter Email & Password
        Frontend->>API: POST /api/auth/login
        API->>DB: Query user & verify bcrypt password
        DB-->>API: Return User record
        API-->>Frontend: Return { user, token }
        Frontend->>Store: Store vasra_token & vasra_user in localStorage
    else Passwordless OTP Login
        User->>Frontend: Request OTP for Email
        Frontend->>API: POST /api/auth/request-otp
        API->>DB: Store OTP in `otps` table (10-min expiry)
        API-->>Frontend: OTP Sent notification
        User->>Frontend: Enter 6-digit OTP
        Frontend->>API: POST /api/auth/verify-otp
        API->>DB: Match OTP and issue JWT
        API-->>Frontend: Return { user, token }
        Frontend->>Store: Store vasra_token & vasra_user in localStorage
    end
```

### Components Involved:
- **Client**: `LoginPage.jsx`, `RegisterPage.jsx`, `ProfilePage.jsx`, `useAuthStore.js`
- **Endpoints**:
  - `POST /api/auth/register` — Creates user record, hashes password with `bcryptjs`.
  - `POST /api/auth/login` — Authenticates credentials, signs JWT token.
  - `POST /api/auth/request-otp` — Generates 6-digit numeric OTP with 10-minute expiry.
  - `POST /api/auth/verify-otp` — Verifies OTP code and initializes user session.
  - `GET /api/auth/me` — Auto-verifies token on app startup (`checkAuth()`).

---

## 2. Product Catalog & Live Search Pipeline

Powers live debounced search auto-suggestions, category filtering, sorting, product details, and recently viewed tracking.

```mermaid
flowchart LR
    Input[User Types Search Query] --> Debounce[250ms Debounce Delay]
    Debounce --> Filter[Filter Cached Product List]
    Filter --> Match[Highlight Matching Substring]
    Match --> Dropdown[Render Typeahead Dropdown UI]
    Dropdown --> Navigate[Navigate to /products/:slug]
```

### Components Involved:
- **Client**: `Navbar.jsx`, `ProductsPage.jsx`, `ProductDetailPage.jsx`, `SidebarFilter.jsx`, `useSearchStore.js`, `useRecentStore.js`
- **Endpoints**:
  - `GET /api/products` — Filterable by `search`, `category`, and sortable by `price-asc`, `price-desc`, `rating`, `newest`.
  - `GET /api/products/:slug` — Retrieves single product record with expanded sizes, colors, and category.
  - `GET /api/categories` — Retrieves list of active categories with product counts.

---

## 3. Contact-to-Buy & Order Fulfillment Pipeline

Triggers when a buyer clicks "Buy Now" or "Contact to Buy", presenting the ultra-luxury poster contact card or proceeding to online order placement.

```mermaid
sequenceDiagram
    autonumber
    actor Buyer
    participant Card as ProductCard / Detail Page
    participant Modal as BuyContactModal
    participant Store as useCartStore
    participant API as Express /api/orders
    participant DB as SQLite Database

    alt Contact to Buy Popup
        Buyer->>Card: Click "Buy Now"
        Card->>Modal: Trigger openModal(product) via useBuyModalStore
        Modal-->>Buyer: Display Poster Popup (Email, Phone, Owner)
    else Online Order Checkout
        Buyer->>Store: Add item to Cart
        Store->>API: POST /api/cart (Sync cart to DB)
        Buyer->>API: POST /api/orders
        API->>DB: Validate stock & calculate subtotal/tax/discount
        API->>DB: Create order & order_items records
        API->>DB: Decrement product inventory stock
        API-->>Buyer: Order Confirmation (ORD-2026-XXXXXX)
    end
```

### Components Involved:
- **Client**: `BuyContactModal.jsx`, `ProductCard.jsx`, `ProductDetailPage.jsx`, `CartPage.jsx`, `CheckoutPage.jsx`, `useBuyModalStore.js`, `useCartStore.js`
- **Endpoints**:
  - `POST /api/orders` — Creates order, validates stock, applies coupon discounts, calculates 18% tax, and decrements product inventory.
  - `POST /api/coupons/validate` — Validates promo codes against min order thresholds and max discount caps.

---

## 4. Wishlist Synchronization Pipeline

Provides cross-device synchronized wishlist items for logged-in users and local storage backup for guests.

```mermaid
flowchart TD
    Action[User Toggles Wishlist Heart] --> Local[Update Local Zustand State]
    Local --> AuthCheck{Is User Logged In?}
    AuthCheck -- Yes --> API[Call POST/DELETE /api/wishlists]
    API --> Sync[Merge & Re-sync with Backend Database]
    AuthCheck -- No --> Persist[Persist in LocalStorage vasra-wishlist-storage]
```

### Components Involved:
- **Client**: `WishlistPage.jsx`, `ProductCard.jsx`, `useWishlistStore.js`
- **Endpoints**:
  - `GET /api/wishlists` — Retrieves user wishlist with parsed product `sizes` and `colors`.
  - `POST /api/wishlists` — Adds item to wishlist (`user_id`, `product_id`).
  - `DELETE /api/wishlists/:productId` — Removes item from wishlist.

---

## 5. Reviews & Rating Recalculation Pipeline

Enables verified user review submissions and automatically recalculates average product star ratings upon approval or deletion.

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant UI as ReviewsSection
    participant API as Express /api/reviews
    participant DB as SQLite Database

    Customer->>UI: Submit 1-5 Star Rating & Review Text
    UI->>API: POST /api/reviews
    API->>DB: Insert record into `reviews` table
    API->>DB: Recalculate AVG(rating) and COUNT(*) for product
    API->>DB: UPDATE products SET rating = avg, review_count = count
    API-->>UI: Review submitted successfully
```

### Components Involved:
- **Client**: `ReviewsSection.jsx`, `AdminReviews.jsx`
- **Endpoints**:
  - `GET /api/reviews/:productId` — Returns approved reviews & rating statistics.
  - `POST /api/reviews` — Submits review (Requires Auth).
  - `GET /api/reviews/admin/all` — Returns all reviews for moderation (Admin Only).
  - `PUT /api/reviews/:id/approve` — Toggles approval visibility and recalculates rating.
  - `DELETE /api/reviews/:id` — Deletes review and recalculates rating.

---

## 6. Admin Management & Analytics Pipeline

Command center for store executive analytics, catalog editing, order fulfillment, customer intelligence, and promo codes.

```mermaid
flowchart TD
    Admin[Admin User] --> Dashboard[Dashboard Overview GET /api/admin/dashboard]
    Admin --> Products[Product Management POST/PUT/DELETE /api/products]
    Admin --> Orders[Order Moderation PUT /api/orders/admin/:id/status]
    Admin --> Customers[Customer Intelligence GET /api/admin/customers]
    Admin --> Coupons[Coupon Management POST/PUT/DELETE /api/coupons]
    Admin --> Settings[Store Config GET/PUT /api/settings]
```

### Components Involved:
- **Client**: `AdminDashboard.jsx`, `AdminProducts.jsx`, `AdminOrders.jsx`, `AdminCustomers.jsx`, `AdminCoupons.jsx`, `AdminSettings.jsx`
- **Endpoints**:
  - `GET /api/admin/dashboard` — Aggregates total revenue, orders, pending orders, products, and recent activity.
  - `POST /api/upload/image` — Multi-part image file upload returning URL.
  - `GET /api/admin/customers` — Computes customer lifetime spend and total orders.

---

## 7. Security & CSRF Protection Pipeline

Protects API endpoints against unauthorized access, origin forgery, and brute-force attempts.

```mermaid
flowchart TD
    Req[Incoming HTTP Request] --> RateLimiter[express-rate-limit Rate Limiter]
    RateLimiter --> CSRF[Origin / Referer Verification Guard]
    CSRF --> AuthGuard{Requires Auth?}
    AuthGuard -- Yes --> JWT[Verify Bearer Token Header]
    JWT --> AdminCheck{Requires Admin?}
    AdminCheck -- Yes --> Role[Verify User Role in owner/maintainer/staff]
    Role -- Pass --> Controller[Execute Controller Action]
    AuthGuard -- No --> Controller
```

### Protection Layers:
1. **JWT Verification (`authMiddleware`)**: Validates `Authorization: Bearer <token>` header against `process.env.JWT_SECRET`.
2. **Role Verification (`adminMiddleware`)**: Restricts routes to `owner`, `maintainer`, `staff`, or `admin` roles.
3. **Origin & Referer Check**: Blocks unauthorized cross-site requests on state-changing methods (`POST`, `PUT`, `DELETE`).
4. **Rate Limiters**:
   - `authLimiter`: Max 20 requests per 15 minutes for `/api/auth`.
   - `apiLimiter`: Max 100 requests per 15 minutes for general endpoints.
