import db from './db.js';

// Shared in-memory store (used when no real MySQL DB is configured).
// Backed by globalThis so every route module in the same server process
// shares ONE orders/reviews state instead of per-route copies.
// NOTE: data is lost on restart / redeploy. Configure DB_* env for MySQL.

const seedOrders = [
  {
    id: 1001,
    order_number: 'JAW-1001',
    customer_name: 'Ahmed Al-Khalifa',
    customer_phone: '+973 3988 1234',
    address: 'Villa 12, Road 402, Block 324',
    city: 'Adliya, Manama',
    district: 'Capital Governorate',
    country: 'Bahrain',
    total_price: 496.500,
    subtotal: 495.000,
    delivery_charge: 1.500,
    currency: 'BHD',
    payment_method: 'benefitpay',
    payment_status: 'verified',
    trx_id: 'BNF-99382103',
    status: 'confirmed',
    courier_tracking_code: 'BHR-EXP-7721',
    notes: 'Please call before arrival.',
    items: [
      {
        id: 990001,
        title: 'Apple iPhone 16 Pro Max 256GB - Desert Titanium',
        price: 495.000,
        quantity: 1,
        image: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/eeae4c8e-025e-49cc-8e56-5e0633fc0c58.jpg'
      }
    ],
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 1002,
    order_number: 'JAW-1002',
    customer_name: 'Salman Rashid',
    customer_phone: '+973 3456 7890',
    address: 'Building 88, Road 1205, Block 212',
    city: 'Muharraq',
    district: 'Muharraq Governorate',
    country: 'Bahrain',
    total_price: 20.000,
    subtotal: 18.500,
    delivery_charge: 1.500,
    currency: 'BHD',
    payment_method: 'benefitpay',
    payment_status: 'pending',
    trx_id: 'BNF-77401924',
    status: 'pending',
    courier_tracking_code: '',
    notes: '',
    items: [
      {
        id: 900023,
        title: 'Coolshark Cooling Game Controller for Mobile (JK02)',
        price: 18.500,
        quantity: 1,
        image: 'https://jawalitelecombd.com/api/products/900023/image'
      }
    ],
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 1003,
    order_number: 'JAW-1003',
    customer_name: 'Rashid Khan',
    customer_phone: '01339893391',
    address: 'House 45, Bypass Road',
    city: 'Ramganj',
    district: 'Lakshmipur',
    country: 'Bangladesh',
    total_price: 5218,
    subtotal: 5158,
    delivery_charge: 60,
    currency: 'BDT',
    payment_method: 'bdt_wallet',
    payment_status: 'pending',
    trx_id: 'BK99X8771A',
    status: 'pending',
    courier_tracking_code: 'STF-882910',
    notes: 'Please pack carefully.',
    items: [
      {
        id: 900023,
        title: 'Coolshark Cooling Game Controller for Mobile (JK02)',
        price: 5158,
        quantity: 1,
        image: 'https://jawalitelecombd.com/api/products/900023/image'
      }
    ],
    created_at: new Date(Date.now() - 3600000).toISOString(),
  }
];

const seedReviews = [
  {
    id: 1,
    product_id: 990001,
    customer_name: 'Abdullah M.',
    customer_phone: '+973 3944****',
    rating: 5,
    comment: 'Authentic 100% genuine iPhone with official warranty. Extremely fast 2-hour delivery in Manama!',
    comment_ar: 'هاتف أصلي ١٠٠٪ مع ضمان رسمي. توصيل سريع جداً خلال ساعتين في المنامة!',
    status: 'approved',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 2,
    product_id: 900023,
    customer_name: 'Tariq H.',
    customer_phone: '+973 3611****',
    rating: 5,
    comment: 'Coolshark controller keeps my phone icy cold during PUBG tournaments. Best gaming gadget in Bahrain.',
    comment_ar: 'مقبض كول شارك ممتاز جداً في تبريد الجوال أثناء لعب ببجي. أفضل أداة ألعاب في البحرين.',
    status: 'approved',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 3,
    product_id: 870019,
    customer_name: 'Fahad K.',
    customer_phone: '+973 3822****',
    rating: 5,
    comment: 'The solar panels and hand crank work perfectly for camping in Sakhir desert!',
    comment_ar: 'الألواح الشمسية والشحن اليدوي يعملون بكفاءة عالية لرحلات التخييم في بر الصخير!',
    status: 'approved',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  }
];

if (!globalThis.__jawaliStore) {
  globalThis.__jawaliStore = {
    orders: JSON.parse(JSON.stringify(seedOrders)),
    reviews: JSON.parse(JSON.stringify(seedReviews)),
  };
}

const store = globalThis.__jawaliStore;

export function getOrders() { return store.orders; }
export function addOrder(order) { store.orders.unshift(order); return order; }
export function findOrder(query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  if (!q) return null;
  return store.orders.find((o) => (o.order_number || '').toLowerCase() === q)
    || store.orders.find((o) => (o.customer_phone || '').replace(/\s+/g, '') === q.replace(/\s+/g, ''))
    || store.orders.find((o) => String(o.id) === q)
    || null;
}
export function getReviews() { return store.reviews; }
export function addReview(r) { store.reviews.unshift(r); return r; }
export function deleteReview(id) {
  const before = store.reviews.length;
  store.reviews = store.reviews.filter((r) => r.id?.toString() !== String(id));
  return store.reviews.length !== before;
}

const round3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;

export function computeStats(orders = store.orders, products = db.getMockDb().products || []) {
  const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
  const bhdOrders = nonCancelled.filter((o) => (o.currency || 'BHD') === 'BHD');
  const total_sales = round3(bhdOrders.reduce((s, o) => s + (Number(o.total_price) || 0), 0));
  const today = new Date().toDateString();
  const todaySales = round3(bhdOrders.filter((o) => new Date(o.created_at).toDateString() === today).reduce((s, o) => s + (Number(o.total_price) || 0), 0));
  const byStatus = (st) => orders.filter((o) => o.status === st).length;
  const distinctPhones = new Set(orders.map((o) => (o.customer_phone || '').trim()).filter(Boolean));
  const pendingPayments = orders.filter((o) => o.payment_status === 'pending').length;
  const stats = {
    total_sales,
    currency: 'BHD',
    total_orders: orders.length,
    pending_orders: byStatus('pending'),
    confirmed_orders: byStatus('confirmed'),
    in_transit_orders: byStatus('in_courier') + byStatus('in_transit') + byStatus('shipped'),
    delivered_orders: byStatus('delivered'),
    cancelled_orders: byStatus('cancelled'),
    total_products: products.length,
    stock_out_count: products.filter((p) => Number(p.stock) === 0).length,
    total_customers: distinctPhones.size,
    // camelCase aliases used by the admin dashboard UI
    totalRevenue: total_sales,
    todaySales,
    totalOrders: orders.length,
    pendingDispatch: byStatus('pending') + byStatus('confirmed'),
    pendingPayments,
    stockOutCount: products.filter((p) => Number(p.stock) === 0).length,
    // Latest orders for the dashboard "Recent Orders" table — same source
    // as the totals above. `total_amount` aliases `total_price` because the
    // dashboard table reads that field name.
    recentOrders: [...orders]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 10)
      .map((o) => ({ ...o, total_amount: o.total_price })),
  };
  return stats;
}

export function customersFromOrders(orders = store.orders) {
  const map = new Map();
  for (const o of orders) {
    const phone = (o.customer_phone || '').trim();
    if (!phone) continue;
    if (!map.has(phone)) {
      map.set(phone, {
        id: map.size + 1,
        name: o.customer_name || 'Guest Customer',
        customer_name: o.customer_name || 'Guest Customer',
        phone,
        orders_count: 0,
        total_orders: 0,
        total_spent: 0,
        city: o.city || '',
        district: o.district || '',
        country: o.country || 'Bahrain',
        currency: o.currency || 'BHD',
      });
    }
    const c = map.get(phone);
    c.orders_count += 1;
    c.total_orders += 1;
    if (o.status !== 'cancelled') c.total_spent = round3(c.total_spent + (Number(o.total_price) || 0));
  }
  return [...map.values()];
}

export default store;
