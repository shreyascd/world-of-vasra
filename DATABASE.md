# 🗄️ World of Vasra — Database Documentation & Schema Architecture

Welcome to the official database documentation for **World of Vasra**. This document provides an exhaustive reference for the database architecture, schema design, table definitions, relationships, indexes, and key configuration parameters.

---

## 📌 Technology Stack & Engine Configuration

- **Database Engine**: SQLite 3
- **ORM / Driver**: `better-sqlite3` (Synchronous, fast C++ binding)
- **Database File**: `server/vasra.db`
- **Concurrency Mode**: `WAL` (Write-Ahead Logging for high concurrent read performance)
- **Integrity**: `foreign_keys = ON` (Strict relational enforcement)

---

## 📊 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ WISHLISTS : "saves"
    USERS ||--o{ CART_ITEMS : "holds"
    USERS ||--o{ REVIEWS : "writes"
    CATEGORIES ||--o{ PRODUCTS : "contains"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
    PRODUCTS ||--o{ ORDER_ITEMS : "ordered in"
    PRODUCTS ||--o{ WISHLISTS : "saved in"
    PRODUCTS ||--o{ REVIEWS : "reviewed in"
    ORDERS ||--o{ ORDER_ITEMS : "contains"
```

---

## 📑 Complete Schema Specifications

### 1. `users` — User Accounts & Role Permissions
Stores all customer, staff, maintainer, and owner accounts with hashed credentials and role scopes.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique auto-incrementing user ID |
| `name` | `TEXT` | `NOT NULL` | Full Name of the user |
| `email` | `TEXT` | `UNIQUE NOT NULL` | Login Email Address |
| `password_hash` | `TEXT` | `NOT NULL` | Bcrypt hashed password |
| `phone` | `TEXT` | `DEFAULT ''` | Contact Phone Number |
| `role` | `TEXT` | `DEFAULT 'customer'` | Access Role (`customer`, `staff`, `maintainer`, `owner`) |
| `is_verified` | `INTEGER` | `DEFAULT 0` | Email / OTP verification flag (0 = unverified, 1 = verified) |
| `reset_token` | `TEXT` | `NULL` | Password reset token string |
| `reset_token_expiry`| `TEXT` | `NULL` | Expiration timestamp for reset token |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Account registration timestamp |

---

### 2. `otps` — One-Time Password Verifications
Manages temporary 6-digit OTP tokens for passwordless login and verification.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `email` | `TEXT` | `PRIMARY KEY` | Target user email address |
| `otp` | `TEXT` | `NOT NULL` | 6-digit OTP verification code |
| `expires_at` | `TEXT` | `NOT NULL` | ISO Expiry timestamp (10-minute window) |

---

### 3. `categories` — Product Categories
Catalog taxonomy for grouping products into curated luxury collections.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique Category ID |
| `name` | `TEXT` | `NOT NULL` | Category Title (e.g., "Men", "Women", "Accessories") |
| `slug` | `TEXT` | `UNIQUE NOT NULL` | URL-friendly unique slug |
| `image_url` | `TEXT` | `DEFAULT ''` | Category banner or icon URL |
| `position` | `INTEGER` | `DEFAULT 0` | Sorting sequence order |
| `is_active` | `INTEGER` | `DEFAULT 1` | Active status flag (0 = hidden, 1 = active) |

---

### 4. `products` — Product Catalog
Main product table storing pricing, inventory, descriptions, and catalog attributes.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique Product ID |
| `title` | `TEXT` | `NOT NULL` | Product Name / Title |
| `slug` | `TEXT` | `UNIQUE NOT NULL` | URL slug |
| `description` | `TEXT` | `DEFAULT ''` | Detailed product narrative |
| `category_id` | `INTEGER` | `REFERENCES categories(id)` | Foreign key linking to category |
| `base_price` | `REAL` | `NOT NULL` | Regular / List price |
| `sale_price` | `REAL` | `NULL` | Discounted / Promotional price |
| `sizes` | `TEXT` | `DEFAULT '[]'` | Available sizes stored as JSON array (e.g. `["S", "M", "L"]`) |
| `colors` | `TEXT` | `DEFAULT '[]'` | Available color codes stored as JSON array |
| `tags` | `TEXT` | `DEFAULT '[]'` | Search & filter tags as JSON array |
| `stock` | `INTEGER` | `DEFAULT 0` | Available stock inventory quantity |
| `rating` | `REAL` | `DEFAULT 0` | Average review rating (0.0 to 5.0) |
| `review_count` | `INTEGER` | `DEFAULT 0` | Total approved reviews counter |
| `is_published` | `INTEGER` | `DEFAULT 1` | Published visibility flag (0 = draft/hidden, 1 = live) |
| `image_url` | `TEXT` | `DEFAULT ''` | Primary cover image URL |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Product creation timestamp |

---

### 5. `product_images` — Additional Product Gallery Images
Supports multi-image galleries for products.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique Image ID |
| `product_id` | `INTEGER` | `NOT NULL REFERENCES products(id) ON DELETE CASCADE` | Link to parent product |
| `url` | `TEXT` | `NOT NULL` | Image asset URL or upload path |
| `alt_text` | `TEXT` | `DEFAULT ''` | Accessible image alt text |
| `position` | `INTEGER` | `DEFAULT 0` | Gallery display order index |

---

### 6. `orders` — Customer Orders & Financial Totals
Stores customer order headers, monetary breakdowns, status, and shipping information.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | Custom Order Identifier (e.g., `ORD-2026-849201`) |
| `user_id` | `INTEGER` | `REFERENCES users(id)` | Link to customer account |
| `status` | `TEXT` | `DEFAULT 'pending'` | Fulfillment Status (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`) |
| `subtotal` | `REAL` | `NOT NULL` | Raw items subtotal sum |
| `discount` | `REAL` | `DEFAULT 0` | Total promo code discount applied |
| `coupon_code` | `TEXT` | `NULL` | Coupon code redeemed for this order |
| `shipping_fee` | `REAL` | `DEFAULT 0` | Shipping charge (0 for digital/free) |
| `tax` | `REAL` | `DEFAULT 0` | Calculated tax amount |
| `total` | `REAL` | `NOT NULL` | Final payable total |
| `payment_method`| `TEXT` | `DEFAULT 'card'` | Payment method identifier |
| `shipping_name` | `TEXT` | `NULL` | Recipient full name |
| `shipping_line1`| `TEXT` | `NULL` | Shipping address line |
| `shipping_city` | `TEXT` | `NULL` | Shipping city |
| `shipping_state`| `TEXT` | `NULL` | Shipping state |
| `shipping_pin` | `TEXT` | `NULL` | Postal pin code |
| `shipping_phone`| `TEXT` | `NULL` | Recipient phone number |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Order timestamp |

---

### 7. `order_items` — Purchased Line Items
Individual product snapshots captured at the exact moment of order placement.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique Line Item ID |
| `order_id` | `TEXT` | `REFERENCES orders(id) ON DELETE CASCADE` | Link to parent order |
| `product_id` | `INTEGER` | `REFERENCES products(id)` | Link to catalog product |
| `title` | `TEXT` | `NOT NULL` | Product title snapshot |
| `size` | `TEXT` | `NULL` | Selected size snapshot |
| `color` | `TEXT` | `NULL` | Selected color snapshot |
| `quantity` | `INTEGER` | `NOT NULL` | Units purchased |
| `price` | `REAL` | `NOT NULL` | Price per unit at purchase |
| `image_url` | `TEXT` | `DEFAULT ''` | Product image thumbnail snapshot |

---

### 8. `reviews` — Product Ratings & Feedback
Stores customer reviews and ratings with admin approval moderation.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique Review ID |
| `product_id` | `INTEGER` | `REFERENCES products(id) ON DELETE CASCADE` | Target product |
| `user_id` | `INTEGER` | `REFERENCES users(id)` | Author user |
| `rating` | `INTEGER` | `NOT NULL CHECK(rating >= 1 AND rating <= 5)` | 1 to 5 star rating |
| `title` | `TEXT` | `DEFAULT ''` | Review summary title |
| `body` | `TEXT` | `DEFAULT ''` | Review commentary body |
| `is_approved` | `INTEGER` | `DEFAULT 1` | Admin moderation status (1 = visible, 0 = hidden) |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Submission timestamp |

---

### 9. `coupons` — Promotional Codes
Manages percentage and flat discount codes with order minimums and usage caps.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique Coupon ID |
| `code` | `TEXT` | `UNIQUE NOT NULL` | Coupon promo code (e.g. `VASRA10`) |
| `discount_type`| `TEXT` | `NOT NULL` | Discount logic (`percentage`, `flat`) |
| `value` | `REAL` | `NOT NULL` | Percentage (e.g. 10) or Flat Amount (e.g. 100) |
| `min_order` | `REAL` | `DEFAULT 0` | Minimum subtotal required |
| `max_discount` | `REAL` | `NULL` | Maximum discount cap amount |
| `usage_limit` | `INTEGER` | `NULL` | Maximum total redemptions |
| `used_count` | `INTEGER` | `DEFAULT 0` | Current number of redemptions |
| `is_active` | `INTEGER` | `DEFAULT 1` | Active status flag (1 = active, 0 = disabled) |
| `expires_at` | `TEXT` | `NULL` | Expiration date string |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Creation timestamp |

---

### 10. `wishlists` — Customer Saved Favorites
Cross-device synced user wishlist items.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique Row ID |
| `user_id` | `INTEGER` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | Customer User ID |
| `product_id` | `INTEGER` | `NOT NULL REFERENCES products(id) ON DELETE CASCADE` | Saved Product ID |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Save timestamp |
| **Composite** | `UNIQUE` | `(user_id, product_id)` | Prevents duplicate product saves |

---

### 11. `cart_items` — Server-side Persistent Cart
Persists user shopping cart items across sessions and devices.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Cart Item ID |
| `user_id` | `INTEGER` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | User ID |
| `product_id` | `INTEGER` | `NOT NULL REFERENCES products(id) ON DELETE CASCADE` | Product ID |
| `size` | `TEXT` | `NULL` | Selected size |
| `color` | `TEXT` | `NULL` | Selected color |
| `quantity` | `INTEGER` | `NOT NULL DEFAULT 1` | Item quantity |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Timestamp added |

---

### 12. `contacts` — Customer Messages & Inquiries
Stores customer contact form messages for admin moderation and support tracking.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Message ID |
| `name` | `TEXT` | `NOT NULL` | Customer Name |
| `email` | `TEXT` | `NOT NULL` | Customer Email |
| `subject` | `TEXT` | `DEFAULT ''` | Subject Header |
| `message` | `TEXT` | `NOT NULL` | Full Message Body |
| `status` | `TEXT` | `DEFAULT 'new'` | Status (`new`, `in_progress`, `resolved`) |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Submission Timestamp |

---

### 13. `settings` — Store Settings & Configuration
Key-value store for global platform toggles, tax display settings, and store details.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `key` | `TEXT` | `PRIMARY KEY` | Configuration Key (e.g. `storeName`, `storeReviews`) |
| `value` | `TEXT` | `NULL` | JSON-encoded or plain text setting value |

---

### 14. `subscribers` — Newsletter Subscriptions
Stores user emails subscribed to the store newsletter.

| Column Name | Data Type | Constraints & Defaults | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Subscriber ID |
| `email` | `TEXT` | `UNIQUE NOT NULL` | Subscribed email address |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Subscription timestamp |

---

## ⚡ Performance Indexes

The database includes explicit secondary indexes to optimize lookup performance across high-frequency endpoints:

```sql
CREATE INDEX IF NOT EXISTS idx_users_email          ON users(email);
CREATE INDEX IF NOT EXISTS idx_products_slug         ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category     ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_published    ON products(is_published);
CREATE INDEX IF NOT EXISTS idx_orders_user           ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status         ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order     ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product       ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_wishlists_user        ON wishlists(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_user       ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_contacts_status       ON contacts(status);
```

---

## ⚙️ Initial Seeded Settings

Upon initialization, the system seeds default store settings in the `settings` table:

```json
{
  "notifyOrder": "true",
  "notifyNewsletter": "false",
  "storeGuestCheckout": "true",
  "storeReviews": "true",
  "storeTaxDisplay": "false",
  "storeName": "\"World of Vasra\"",
  "contactEmail": "\"hello@vasra.com\"",
  "currency": "\"INR\"",
  "taxRate": "18"
}
```

---

## 💡 Common Maintenance Commands

### Reset & Re-initialize Database
To rebuild the SQLite database from scratch, delete the `vasra.db` file and restart the backend server:

```powershell
Remove-Item -Path "server/vasra.db" -ErrorAction SilentlyContinue
npm run dev
```
