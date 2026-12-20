// Helpers for translating MySQL rows <-> API objects.
//
// mysql2 returns DECIMAL columns as strings and BIGINT/TINYINT as numbers;
// the in-memory mock (and therefore the admin UI / storefront) uses plain
// JS numbers for money and counts. These mappers normalise DB rows so the
// API response shape is identical in DB mode and mock mode.

const num = (v) => (v === null || v === undefined || v === '' ? v : Number(v));
const numOr = (v, dflt) => (v === null || v === undefined || v === '' ? dflt : Number(v));

export const round3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;

// ---------------------------------------------------------------- products
// Every column of the products table that the API reads/writes.
export const PRODUCT_COLUMNS = [
  'title', 'title_ar', 'brand', 'sku', 'price', 'old_price', 'cost_price', 'stock',
  'badge', 'badge_ar', 'image', 'gallery_images', 'rating', 'reviews_count',
  'category_id', 'sub_category', 'is_featured', 'is_bestseller', 'is_new',
  'is_active', 'sort_order', 'views', 'description', 'description_ar',
  'short_description', 'short_description_ar', 'features', 'features_ar', 'warranty', 'colors', 'sizes', 'condition',
];

const PRODUCT_NUMERIC = [
  'price', 'old_price', 'cost_price', 'stock', 'rating', 'reviews_count', 'category_id',
  'is_featured', 'is_bestseller', 'is_new', 'is_active', 'sort_order', 'views',
];


// Short content version for an image string: changes whenever the image
// bytes change, so image-route URLs can be cache-busted with ?v= — the
// image routes send long CDN cache headers (s-maxage=86400), and without
// a version a replaced photo keeps serving the old cached copy for up to
// a day (client report 2026-12-06: category pic changed, not live).
export function imgVersion(value) {
  const s = String(value || '');
  let h = 0x811c9dc5;
  const mix = (str) => {
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
  };
  mix(s.slice(0, 1024));
  if (s.length > 2048) mix(s.slice(Math.floor(s.length / 2) - 512, Math.floor(s.length / 2) + 512));
  if (s.length > 1024) mix(s.slice(-1024));
  return s.length.toString(36) + '-' + (h >>> 0).toString(36);
}

export function mapProductRow(row) {
  if (!row) return row;
  const out = { ...row };
  for (const key of PRODUCT_NUMERIC) {
    if (out[key] !== undefined && out[key] !== null) out[key] = Number(out[key]);
  }
  if (out.id !== undefined && out.id !== null) out.id = Number(out.id);
  // Uploaded images live in the DB as data: URIs. Never ship the base64 in
  // API JSON (it made /api/products ~640 KB) — the image route serves them.
  if (typeof out.image === 'string' && out.image.startsWith('data:')) {
    out.image = `/api/products/${out.id}/image?v=${imgVersion(out.image)}`;
  }
  return out;
}

// Normalise one product field value coming from an admin payload before it
// is stored (DB insert/update). Rounds money to 3 decimals (BHD fils) and
// coerces numeric/boolean-ish fields so a price of 9.900 is never stored as
// 9.899999618530272 and category_id is the numeric id the form sends.
export function normalizeProductField(key, value) {
  switch (key) {
    case 'price':
      return round3(value || 0);
    case 'old_price':
    case 'cost_price':
      return value === null || value === undefined || value === '' ? null : round3(value);
    case 'stock':
    case 'reviews_count':
    case 'sort_order':
    case 'views':
      return numOr(value, 0);
    case 'rating':
      return numOr(value, 0);
    case 'category_id':
      return value === null || value === undefined || value === '' ? null : Number(value);
    case 'is_featured':
    case 'is_bestseller':
    case 'is_new':
    case 'is_active':
      return value === true || value === 1 || value === '1' ? 1 : 0;
    case 'gallery_images':
      if (Array.isArray(value)) return JSON.stringify(value);
      return value || '';
    default:
      return value === undefined ? null : value;
  }
}

// Build a {column: value} object from a payload, keeping only known product
// columns that are actually present in the payload.
export function pickProductFields(body, { forInsert = false } = {}) {
  const out = {};
  for (const key of PRODUCT_COLUMNS) {
    if (body[key] !== undefined) out[key] = normalizeProductField(key, body[key]);
    else if (forInsert) out[key] = normalizeProductField(key, undefined);
  }
  // CRITICAL GUARD: read paths rewrite a stored data-URI image to the
  // storefront URL /api/products/<id>/image (see mapProductRow). The admin
  // form loads that URL and sends it back on save — writing it into the
  // column would DESTROY the stored image bytes (this wiped the images of
  // 35 products on 2026-12-04). A self-referential image path is never a
  // legitimate stored value, so drop it and keep the existing column.
  if (typeof out.image === 'string' && out.image.startsWith('/api/products/')) {
    delete out.image;
  }
  return out;
}

// -------------------------------------------------------------- categories
export function mapCategoryRow(row) {
  if (!row) return row;
  const out = { ...row };
  if (out.id != null) out.id = Number(out.id);
  if (out.sort_order != null) out.sort_order = Number(out.sort_order);
  // Same rule as products: never ship a stored data-URI image in API JSON
  // (17 category photos made GET /api/categories ~39 MB / ~18 s — the shop
  // page fetches it). The image route serves the bytes; ?v= cache-busts.
  // Write paths guard against this URL being saved back (see categories
  // PUT/POST), exactly like pickProductFields does for products.
  if (typeof out.image === 'string' && out.image.startsWith('data:')) {
    out.image = `/api/categories/${out.id}/image?v=${imgVersion(out.image)}`;
  }
  return out;
}

export function mapSubCategoryRow(row) {
  if (!row) return row;
  const out = { ...row };
  if (out.id != null) out.id = Number(out.id);
  if (out.category_id != null) out.category_id = Number(out.category_id);
  if (out.sort_order != null) out.sort_order = Number(out.sort_order);
  return out;
}

// ----------------------------------------------------------------- banners
export function mapBannerRow(row) {
  if (!row) return row;
  const out = { ...row };
  if (out.id != null) out.id = Number(out.id);
  if (out.is_active != null) out.is_active = Number(out.is_active);
  if (out.sort_order != null) out.sort_order = Number(out.sort_order);
  return out;
}

// ----------------------------------------------------------------- coupons
export function mapCouponRow(row) {
  if (!row) return row;
  const out = { ...row };
  if (out.id != null) out.id = Number(out.id);
  if (out.discount_value != null) out.discount_value = Number(out.discount_value);
  if (out.min_spend != null) out.min_spend = Number(out.min_spend);
  if (out.is_active != null) out.is_active = Number(out.is_active);
  // The admin coupons page reads `min_order`; the API/checkout use
  // `min_spend`. Expose both so both consumers work in DB mode.
  out.min_order = out.min_spend;
  if (out.expiry_date instanceof Date) {
    out.expiry_date = out.expiry_date.toISOString().slice(0, 10);
  }
  return out;
}

// ---------------------------------------------------------- payment methods
export function mapPaymentMethodRow(row) {
  if (!row) return row;
  const out = { ...row };
  // Mock seed uses real booleans for is_active.
  if (out.is_active != null) out.is_active = Boolean(Number(out.is_active));
  if (out.fee_amount != null) out.fee_amount = Number(out.fee_amount);
  return out;
}

// ------------------------------------------------------------------ orders
export function mapOrderRow(row) {
  if (!row) return row;
  const out = { ...row };
  if (out.id != null) out.id = Number(out.id);
  for (const key of ['subtotal', 'delivery_charge', 'discount_amount', 'total_price']) {
    if (out[key] != null) out[key] = Number(out[key]);
  }
  if (typeof out.items === 'string') {
    try {
      out.items = JSON.parse(out.items);
    } catch {
      out.items = [];
    }
  }
  if (!Array.isArray(out.items)) out.items = out.items || [];
  out.customer_address = [out.address, out.city, out.district, out.country].filter(Boolean).join(', ');
  if (out.created_at instanceof Date) out.created_at = out.created_at.toISOString();
  if (out.updated_at instanceof Date) out.updated_at = out.updated_at.toISOString();
  return out;
}

// Columns of the orders table that an admin update may write.
export const ORDER_UPDATE_COLUMNS = [
  'customer_name', 'customer_phone', 'address', 'city', 'district', 'delivery_zone', 'country',
  'subtotal', 'delivery_charge', 'discount_amount', 'total_price', 'currency',
  'payment_method', 'payment_status', 'trx_id', 'status', 'courier_name',
  'courier_tracking_code', 'notes',
];

// ----------------------------------------------------------------- reviews
export function mapReviewRow(row) {
  if (!row) return row;
  const out = { ...row };
  if (out.id != null) out.id = Number(out.id);
  if (out.product_id != null) out.product_id = Number(out.product_id);
  if (out.rating != null) out.rating = Number(out.rating);
  if (out.created_at instanceof Date) out.created_at = out.created_at.toISOString();
  return out;
}

export { num, numOr };
