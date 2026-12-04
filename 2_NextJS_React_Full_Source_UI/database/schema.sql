-- Jawaly Telecom Bahrain — MySQL 8 schema

CREATE TABLE IF NOT EXISTS settings (
  setting_key VARCHAR(100) NOT NULL PRIMARY KEY,
  setting_value TEXT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS categories (
  id BIGINT NOT NULL PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  name_ar VARCHAR(191) NULL,
  slug VARCHAR(191) NOT NULL UNIQUE,
  icon VARCHAR(100) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS products (
  id BIGINT NOT NULL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  title_ar VARCHAR(500) NULL,
  brand VARCHAR(191) NULL,
  sku VARCHAR(191) NULL,
  price DECIMAL(12,3) NOT NULL DEFAULT 0,
  old_price DECIMAL(12,3) NULL,
  cost_price DECIMAL(12,3) NULL,
  stock INT NOT NULL DEFAULT 0,
  badge VARCHAR(100) NULL,
  badge_ar VARCHAR(100) NULL,
  image MEDIUMTEXT NULL,
  gallery_images MEDIUMTEXT NULL,
  rating DECIMAL(3,2) NULL DEFAULT 0,
  reviews_count INT NOT NULL DEFAULT 0,
  category_id BIGINT NULL,
  sub_category VARCHAR(191) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_bestseller TINYINT(1) NOT NULL DEFAULT 0,
  is_new TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  views INT NOT NULL DEFAULT 0,
  description TEXT NULL,
  description_ar TEXT NULL,
  short_description TEXT NULL,
  short_description_ar TEXT NULL,
  features TEXT NULL,
  features_ar TEXT NULL,
  warranty VARCHAR(500) NULL,
  colors VARCHAR(500) NULL,
  sizes VARCHAR(500) NULL,
  `condition` VARCHAR(50) NULL DEFAULT 'New',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_products_category (category_id),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sub_categories (
  id BIGINT NOT NULL PRIMARY KEY,
  category_id BIGINT NOT NULL,
  name VARCHAR(191) NOT NULL,
  name_ar VARCHAR(191) NULL,
  slug VARCHAR(191) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sub_categories_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS coupons (
  id BIGINT NOT NULL PRIMARY KEY,
  code VARCHAR(100) NOT NULL UNIQUE,
  discount_type VARCHAR(20) NOT NULL DEFAULT 'flat',
  discount_value DECIMAL(12,3) NOT NULL DEFAULT 0,
  min_spend DECIMAL(12,3) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  expiry_date DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS banners (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  title_ar VARCHAR(500) NULL,
  subtitle TEXT NULL,
  subtitle_ar TEXT NULL,
  badge VARCHAR(191) NULL,
  badge_ar VARCHAR(191) NULL,
  image TEXT NULL,
  link VARCHAR(500) NULL,
  button_text VARCHAR(191) NULL,
  button_text_ar VARCHAR(191) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payment_methods (
  id VARCHAR(100) NOT NULL PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  name_ar VARCHAR(191) NULL,
  code VARCHAR(100) NOT NULL UNIQUE,
  type VARCHAR(50) NOT NULL DEFAULT 'gateway',
  icon VARCHAR(100) NULL,
  logo VARCHAR(500) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  account_number VARCHAR(191) NULL,
  iban VARCHAR(100) NULL,
  instructions TEXT NULL,
  instructions_ar TEXT NULL,
  fee_type VARCHAR(20) NOT NULL DEFAULT 'none',
  fee_amount DECIMAL(12,3) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  customer_name VARCHAR(191) NOT NULL,
  customer_phone VARCHAR(100) NOT NULL,
  address TEXT NULL,
  city VARCHAR(191) NULL,
  district VARCHAR(191) NULL,
  delivery_zone VARCHAR(191) NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'Bahrain',
  subtotal DECIMAL(12,3) NOT NULL DEFAULT 0,
  delivery_charge DECIMAL(12,3) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(12,3) NOT NULL DEFAULT 0,
  total_price DECIMAL(12,3) NOT NULL DEFAULT 0,
  currency VARCHAR(10) NOT NULL DEFAULT 'BHD',
  payment_method VARCHAR(100) NULL,
  payment_status VARCHAR(50) NOT NULL DEFAULT 'pending',
  trx_id VARCHAR(191) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  courier_name VARCHAR(191) NULL,
  courier_tracking_code VARCHAR(191) NULL,
  notes TEXT NULL,
  items JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_orders_phone (customer_phone),
  INDEX idx_orders_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id BIGINT NULL,
  title VARCHAR(500) NOT NULL,
  price DECIMAL(12,3) NOT NULL DEFAULT 0,
  quantity INT NOT NULL DEFAULT 1,
  image TEXT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL,
  customer_name VARCHAR(191) NOT NULL,
  customer_phone VARCHAR(100) NULL,
  rating INT NOT NULL DEFAULT 5,
  comment TEXT NULL,
  comment_ar TEXT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_reviews_product (product_id),
  INDEX idx_reviews_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS admins (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'staff',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  actor VARCHAR(191) NULL,
  action VARCHAR(191) NOT NULL,
  details TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activity_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Brands with logos (Morslon-style brand browsing). Products link to a brand
-- by NAME (products.brand); slug is derived from the name. logo may be an
-- image URL or a data: URI (served via /api/brands/<id>/logo).
CREATE TABLE IF NOT EXISTS brands (
  id BIGINT NOT NULL PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  name_ar VARCHAR(191) NULL,
  slug VARCHAR(191) NOT NULL UNIQUE,
  logo LONGTEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Customer (shopper) accounts. Guest checkout does not need a row here;
-- registering saves name/phone/address so checkout prefills next time.
-- Orders link via orders.customer_id (added by an idempotent migration in
-- the setup-database route) and also match by phone for older guest orders.
CREATE TABLE IF NOT EXISTS customers (
  id BIGINT NOT NULL PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  phone VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(191) NULL,
  password_hash VARCHAR(255) NOT NULL,
  address TEXT NULL,
  area VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
