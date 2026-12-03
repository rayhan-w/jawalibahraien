import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { customerFromRequest } from '@/lib/customerAuth';

// GET /api/auth/orders — the logged-in customer's order history. Matches by
// customer_id when set, and also by phone number, so orders placed as a
// guest with the same phone before registering show up too.
export async function GET(req) {
  try {
    const session = customerFromRequest(req);
    if (!session) return NextResponse.json({ success: false, message: 'Not logged in.' }, { status: 401 });
    if (!db.hasDb) return NextResponse.json({ success: true, data: [] });
    let rows = [];
    try {
      const [byId] = await db.query(
        'SELECT * FROM orders WHERE customer_id = ? OR customer_phone = ? ORDER BY created_at DESC LIMIT 50',
        [session.sub, session.phone]
      );
      rows = byId;
    } catch {
      const [byPhone] = await db.query(
        'SELECT * FROM orders WHERE customer_phone = ? ORDER BY created_at DESC LIMIT 50',
        [session.phone]
      );
      rows = byPhone;
    }
    const data = (rows || []).map((o) => ({
      order_number: o.order_number,
      status: o.status,
      payment_method: o.payment_method,
      payment_status: o.payment_status,
      total: Number(o.total_price ?? o.total ?? 0),
      currency: o.currency || 'BHD',
      created_at: o.created_at,
      items: (() => {
        if (Array.isArray(o.items)) return o.items;
        if (typeof o.items === 'string') { try { const p = JSON.parse(o.items); return Array.isArray(p) ? p : []; } catch { return []; } }
        return [];
      })(),
    }));
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
