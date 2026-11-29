import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { computeStats, getOrders } from '@/lib/store';
import { mapOrderRow } from '@/lib/rows';

function buildSalesSeries(orders) {
  const days = [];
  const map = new Map();
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const entry = { date: key, revenue: 0, orders: 0 };
    days.push(entry);
    map.set(key, entry);
  }
  for (const o of orders || []) {
    if (!o || o.status === 'cancelled') continue;
    if (!o.created_at) continue;
    const d = new Date(o.created_at);
    if (Number.isNaN(d.getTime())) continue;
    const key = d.toISOString().slice(0, 10);
    const entry = map.get(key);
    if (!entry) continue;
    entry.orders += 1;
    const currency = o.currency || 'BHD';
    if (currency === 'BHD') {
      entry.revenue = Math.round(((entry.revenue || 0) + (Number(o.total_price) || 0)) * 1000) / 1000;
    }
  }
  return days;
}

function buildLowStock(products) {
  return (products || [])
    .filter((p) => p && p.is_active !== 0 && p.is_active !== false && Number(p.stock) <= 5)
    .map((p) => ({ id: p.id, title: p.title, stock: Number(p.stock) || 0 }))
    .sort((a, b) => a.stock - b.stock);
}

export async function GET() {
  try {
    if (db.hasDb) {
      try {
        // Compute from the real DB so the dashboard survives restarts and
        // agrees across server instances.
        const [orderRows] = await db.queryStrict('SELECT * FROM orders ORDER BY created_at DESC');
        const [productRows] = await db.queryStrict('SELECT id, title, stock, is_active FROM products');
        const orders = orderRows.map(mapOrderRow);
        const data = {
          ...computeStats(orders, productRows),
          salesSeries: buildSalesSeries(orders),
          lowStock: buildLowStock(productRows),
        };
        return NextResponse.json({ success: true, data });
      } catch (err) {
        console.warn('admin stats: DB read failed, using in-memory store:', err.message);
      }
    }
    const orders = getOrders();
    const products = db.getMockDb().products || [];
    const data = {
      ...computeStats(),
      salesSeries: buildSalesSeries(orders),
      lowStock: buildLowStock(products),
    };
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
