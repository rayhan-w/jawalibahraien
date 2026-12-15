import { NextResponse } from 'next/server';
import db, { hasDb } from '@/lib/db';
import { tapConfigured, createTapCharge } from '@/lib/tap';

// POST { orderNumber } -> creates a Tap charge for the order's DB total
// (never a client-supplied amount) and returns the hosted payment URL.
export async function POST(req) {
  try {
    if (!tapConfigured()) {
      return NextResponse.json(
        { success: false, message: 'Card payment is not configured yet.' },
        { status: 503 }
      );
    }
    const { orderNumber } = await req.json().catch(() => ({}));
    if (!orderNumber || !hasDb) {
      return NextResponse.json({ success: false, message: 'Order not found.' }, { status: 400 });
    }

    const [rows] = await db.queryStrict(
      'SELECT order_number, customer_name, customer_phone, total_price, currency, payment_method, payment_status FROM orders WHERE order_number = ? LIMIT 1',
      [orderNumber]
    );
    const order = rows && rows[0];
    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found.' }, { status: 404 });
    }
    if (order.payment_status === 'paid') {
      return NextResponse.json({ success: false, message: 'Order already paid.' }, { status: 409 });
    }

    const charge = await createTapCharge(order);
    await db.queryStrict('UPDATE orders SET trx_id = ? WHERE order_number = ?', [
      charge.id,
      order.order_number,
    ]);

    const url = charge.transaction?.url;
    if (!url) {
      return NextResponse.json(
        { success: false, message: 'Payment page could not be created.' },
        { status: 502 }
      );
    }
    return NextResponse.json({ success: true, url, chargeId: charge.id });
  } catch (err) {
    console.error('tap create error:', err.message);
    return NextResponse.json(
      { success: false, message: 'Could not start card payment. Please try again.' },
      { status: 500 }
    );
  }
}
