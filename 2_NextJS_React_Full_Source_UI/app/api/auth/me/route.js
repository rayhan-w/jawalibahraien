import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { customerFromRequest, publicCustomer } from '@/lib/customerAuth';

// GET /api/auth/me — current logged-in customer (or null).
// PUT /api/auth/me — update saved profile (name, email, address, area) so
// checkout can prefill next time.
export async function GET(req) {
  try {
    const session = customerFromRequest(req);
    if (!session || !db.hasDb) return NextResponse.json({ success: true, data: null });
    const [rows] = await db.query('SELECT * FROM customers WHERE id = ? LIMIT 1', [session.sub]);
    if (!rows || !rows[0]) return NextResponse.json({ success: true, data: null });
    return NextResponse.json({ success: true, data: publicCustomer(rows[0]) });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const session = customerFromRequest(req);
    if (!session) return NextResponse.json({ success: false, message: 'Not logged in.' }, { status: 401 });
    if (!db.hasDb) return NextResponse.json({ success: false, message: 'Unavailable.' }, { status: 503 });
    const body = await req.json();
    await db.queryStrict(
      'UPDATE customers SET name = ?, email = ?, address = ?, area = ? WHERE id = ?',
      [
        String(body.name || session.name).trim(),
        String(body.email || '').trim() || null,
        body.address || null,
        body.area || null,
        session.sub,
      ]
    );
    const [rows] = await db.query('SELECT * FROM customers WHERE id = ? LIMIT 1', [session.sub]);
    return NextResponse.json({ success: true, data: publicCustomer(rows[0]) });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
