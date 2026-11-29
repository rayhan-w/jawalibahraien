import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { computeStats } from '@/lib/store';
import { mapOrderRow } from '@/lib/rows';

export async function GET() {
  try {
    if (db.hasDb) {
      try {
        // Compute from the real DB so the dashboard survives restarts and
        // agrees across server instances.
        const [orderRows] = await db.queryStrict('SELECT * FROM orders ORDER BY created_at DESC');
        const [productRows] = await db.queryStrict('SELECT id, stock FROM products');
        const orders = orderRows.map(mapOrderRow);
        return NextResponse.json({ success: true, data: computeStats(orders, productRows) });
      } catch (err) {
        console.warn('admin stats: DB read failed, using in-memory store:', err.message);
      }
    }
    return NextResponse.json({ success: true, data: computeStats() });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
