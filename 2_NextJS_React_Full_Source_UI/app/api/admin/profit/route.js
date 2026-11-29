import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';
import { mapOrderRow, round3 } from '@/lib/rows';
import { getOrders } from '@/lib/store';

export async function GET(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    let orders = [];
    let costMap = {};
    let titleMap = {};
    if (db.hasDb) {
      try {
        const [orderRows] = await db.queryStrict('SELECT * FROM orders');
        orders = orderRows.map(mapOrderRow);
        const [prodRows] = await db.queryStrict('SELECT id, title, cost_price FROM products');
        for (const p of prodRows) {
          costMap[String(p.id)] = Number(p.cost_price) || 0;
          titleMap[String(p.id)] = p.title;
        }
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
    } else {
      orders = [...getOrders()];
      for (const p of db.getMockDb().products) {
        costMap[String(p.id)] = Number(p.cost_price) || 0;
        titleMap[String(p.id)] = p.title;
      }
    }

    const active = orders.filter((o) => o.status !== 'cancelled');
    let total_revenue = 0, total_cost = 0, order_total = 0;
    const per = new Map();
    for (const o of active) {
      order_total += Number(o.total_price) || 0;
      for (const item of o.items || []) {
        const qty = Number(item.quantity ?? item.qty ?? 1) || 0;
        const price = Number(item.price) || 0;
        const rev = price * qty;
        const cost = (costMap[String(item.id)] ?? 0) * qty;
        total_revenue += rev; total_cost += cost;
        const key = String(item.id);
        if (!per.has(key)) per.set(key, { id: item.id, title: item.title || titleMap[key] || '', units: 0, revenue: 0, cost: 0, profit: 0 });
        const agg = per.get(key);
        if (!agg.title) agg.title = titleMap[key] || '';
        agg.units += qty; agg.revenue += rev; agg.cost += cost; agg.profit = agg.revenue - agg.cost;
      }
    }
    const gross_profit = total_revenue - total_cost;
    const per_product = [...per.values()]
      .map((p) => ({ ...p, revenue: round3(p.revenue), cost: round3(p.cost), profit: round3(p.profit) }))
      .sort((a, b) => b.profit - a.profit);
    return NextResponse.json({
      success: true,
      data: {
        total_revenue: round3(total_revenue),
        order_total: round3(order_total),
        total_cost: round3(total_cost),
        gross_profit: round3(gross_profit),
        margin_pct: total_revenue ? round3((gross_profit / total_revenue) * 100) : 0,
        per_product,
      },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
