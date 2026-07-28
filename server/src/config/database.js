const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '..', 'vasra.db');

async function initDB() {
  const db = new Database(DB_PATH);
  
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = NORMAL');
  db.pragma('foreign_keys = ON');

  // No-op method for backwards compatibility with custom wrapper
  db.saveToDisk = () => {};
  
  // Create tables (IF NOT EXISTS = safe to run every time)
  db.exec(`
    -- ─── Users ───
    CREATE TABLE IF NOT EXISTS users (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT    NOT NULL,
      email           TEXT    UNIQUE NOT NULL,
      password_hash   TEXT    NOT NULL,
      phone           TEXT    DEFAULT '',
      role            TEXT    DEFAULT 'customer',
      is_verified     INTEGER DEFAULT 0,
      reset_token     TEXT,
      reset_token_expiry TEXT,
      created_at      TEXT    DEFAULT (datetime('now'))
    );

    -- ─── OTPs ───
    CREATE TABLE IF NOT EXISTS otps (
      email           TEXT    PRIMARY KEY,
      otp             TEXT    NOT NULL,
      expires_at      TEXT    NOT NULL
    );

    -- ─── Categories ───
    CREATE TABLE IF NOT EXISTS categories (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT    NOT NULL,
      slug      TEXT    UNIQUE NOT NULL,
      image_url TEXT    DEFAULT '',
      position  INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1
    );

    -- ─── Products ───
    CREATE TABLE IF NOT EXISTS products (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      title        TEXT    NOT NULL,
      slug         TEXT    UNIQUE NOT NULL,
      description  TEXT    DEFAULT '',
      category_id  INTEGER REFERENCES categories(id),
      base_price   REAL    NOT NULL,
      sale_price   REAL,
      sizes        TEXT    DEFAULT '[]',
      colors       TEXT    DEFAULT '[]',
      tags         TEXT    DEFAULT '[]',
      stock        INTEGER DEFAULT 0,
      rating       REAL    DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      is_published INTEGER DEFAULT 1,
      image_url    TEXT    DEFAULT '',
      created_at   TEXT    DEFAULT (datetime('now'))
    );

    -- ─── Product Images ───
    CREATE TABLE IF NOT EXISTS product_images (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      url        TEXT    NOT NULL,
      alt_text   TEXT    DEFAULT '',
      position   INTEGER DEFAULT 0
    );

    -- ─── Orders ───
    CREATE TABLE IF NOT EXISTS orders (
      id               TEXT PRIMARY KEY,
      user_id          INTEGER REFERENCES users(id),
      status           TEXT    DEFAULT 'pending',
      subtotal         REAL    NOT NULL,
      discount         REAL    DEFAULT 0,
      coupon_code      TEXT,
      shipping_fee     REAL    DEFAULT 0,
      tax              REAL    DEFAULT 0,
      total            REAL    NOT NULL,
      payment_method   TEXT    DEFAULT 'card',
      shipping_name    TEXT,
      shipping_line1   TEXT,
      shipping_city    TEXT,
      shipping_state   TEXT,
      shipping_pin     TEXT,
      shipping_phone   TEXT,
      tracking_carrier TEXT,
      tracking_number  TEXT,
      created_at       TEXT    DEFAULT (datetime('now'))
    );

    -- ─── Order Items ───
    CREATE TABLE IF NOT EXISTS order_items (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id   TEXT    REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id),
      title      TEXT    NOT NULL,
      size       TEXT,
      color      TEXT,
      quantity   INTEGER NOT NULL,
      price      REAL    NOT NULL,
      image_url  TEXT    DEFAULT ''
    );

    -- ─── Reviews ───
    CREATE TABLE IF NOT EXISTS reviews (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id  INTEGER REFERENCES products(id) ON DELETE CASCADE,
      user_id     INTEGER REFERENCES users(id),
      rating      INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      title       TEXT    DEFAULT '',
      body        TEXT    DEFAULT '',
      is_approved INTEGER DEFAULT 1,
      created_at  TEXT    DEFAULT (datetime('now'))
    );

    -- ─── Coupons ───
    CREATE TABLE IF NOT EXISTS coupons (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      code          TEXT    UNIQUE NOT NULL,
      discount_type TEXT    NOT NULL,
      value         REAL    NOT NULL,
      min_order     REAL    DEFAULT 0,
      max_discount  REAL,
      usage_limit   INTEGER,
      used_count    INTEGER DEFAULT 0,
      is_active     INTEGER DEFAULT 1,
      expires_at    TEXT,
      created_at    TEXT    DEFAULT (datetime('now'))
    );

    -- ─── Wishlists ───
    CREATE TABLE IF NOT EXISTS wishlists (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TEXT    DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id)
    );

    -- ─── Saved Addresses ───
    CREATE TABLE IF NOT EXISTS addresses (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      label      TEXT    DEFAULT 'Home',
      name       TEXT    NOT NULL,
      line1      TEXT    NOT NULL,
      line2      TEXT    DEFAULT '',
      city       TEXT    NOT NULL,
      state      TEXT    NOT NULL,
      pin        TEXT    NOT NULL,
      phone      TEXT    DEFAULT '',
      is_default INTEGER DEFAULT 0,
      created_at TEXT    DEFAULT (datetime('now'))
    );

    -- ─── Cart Items ───
    CREATE TABLE IF NOT EXISTS cart_items (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      size       TEXT,
      color      TEXT,
      quantity   INTEGER NOT NULL DEFAULT 1,
      created_at TEXT    DEFAULT (datetime('now'))
    );

    -- ─── Contacts ───
    CREATE TABLE IF NOT EXISTS contacts (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      email      TEXT    NOT NULL,
      subject    TEXT    DEFAULT '',
      message    TEXT    NOT NULL,
      status     TEXT    DEFAULT 'new',
      created_at TEXT    DEFAULT (datetime('now'))
    );

    -- ─── Settings ───
    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT
    );

    -- ─── Newsletter Subscribers ───
    CREATE TABLE IF NOT EXISTS subscribers (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      email      TEXT    UNIQUE NOT NULL,
      created_at TEXT    DEFAULT (datetime('now'))
    );
  `);

  db.exec(`
    INSERT OR IGNORE INTO settings (key, value) VALUES 
    ('notifyOrder', 'true'),
    ('notifyNewsletter', 'false'),
    ('storeGuestCheckout', 'true'),
    ('storeReviews', 'true'),
    ('storeTaxDisplay', 'false'),
    ('storeName', '"World of Vasra"'),
    ('contactEmail', '"hello@vasra.com"'),
    ('currency', '"INR"'),
    ('taxRate', '18');
  `);

  // Performance indexes
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_users_email          ON users(email)',
    'CREATE INDEX IF NOT EXISTS idx_products_slug         ON products(slug)',
    'CREATE INDEX IF NOT EXISTS idx_products_category     ON products(category_id)',
    'CREATE INDEX IF NOT EXISTS idx_products_published    ON products(is_published)',
    'CREATE INDEX IF NOT EXISTS idx_orders_user           ON orders(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_orders_status         ON orders(status)',
    'CREATE INDEX IF NOT EXISTS idx_order_items_order     ON order_items(order_id)',
    'CREATE INDEX IF NOT EXISTS idx_reviews_product       ON reviews(product_id)',
    'CREATE INDEX IF NOT EXISTS idx_wishlists_user        ON wishlists(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_addresses_user        ON addresses(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_product_images_prod   ON product_images(product_id)',
    'CREATE INDEX IF NOT EXISTS idx_coupons_code          ON coupons(code)',
    'CREATE INDEX IF NOT EXISTS idx_cart_items_user       ON cart_items(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_contacts_status       ON contacts(status)',
  ];
  for (const idx of indexes) db.exec(idx);
  
  return db;
}

module.exports = { initDB };
