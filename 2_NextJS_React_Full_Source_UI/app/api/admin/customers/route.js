import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { customersFromOrders } from '@/lib/store';
import { mapOrderRow } from '@/lib/rows';

const seedCustomers = [
  { id: 1, name: 'Ahmed Al-Khalifa', phone: '+973 3988 1234', orders_count: 5, total_orders: 5, total_spent: 890.500, city: 'Manama', country: 'Bahrain' },
  { id: 2, name: 'Salman Rashid', phone: '+973 3456 7890', orders_count: 2, total_orders: 2, total_spent: 45.000, city: 'Muharraq', country: 'Bahrain' },
  { id: 3, name: 'Rashid Khan', phone: '01339893391', orders_count: 3, total_orders: 3, total_spent: 12500, city: 'Ramganj', country: 'Bangladesh' },
  { id: 4, name: 'Maryam Ebrahim', phone: '+973 3912 3344', orders_count: 4, total_orders: 4, total_spent: 610.000, city: 'Riffa', country: 'Bahrain' },
];

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');

    let derived = null;
    if (db.hasDb) {
      try {
        const [rows] = await db.queryStrict('SELECT * FROM orders ORDER BY created_at DESC');
        derived = customersFromOrders(rows.map(mapOrderRow));
      } catch (err) {
        console.warn('admin customers: DB read failed, using in-memory store:', err.message);
      }
    }
    if (!derived) derived = customersFromOrders();

    const byPhone = new Map();
    for (const c of derived) byPhone.set(c.phone.replace(/\s+/g, ''), c);
    for (const c of seedCustomers) {
      const key = c.phone.replace(/\s+/g, '');
      if (!byPhone.has(key)) byPhone.set(key, c);
    }
    let data = [...byPhone.values()];
    if (phone) data = data.filter((c) => c.phone.includes(phone.trim()));
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
