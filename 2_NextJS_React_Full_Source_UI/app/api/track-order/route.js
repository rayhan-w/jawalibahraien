import { NextResponse } from 'next/server';
import { findOrder, getOrders } from '@/lib/store';
import db from '@/lib/db';
import { mapOrderRow } from '@/lib/rows';

const STEPS = [
  { key: 'pending', title: 'Order Placed', title_ar: 'تم تقديم الطلب' },
  { key: 'confirmed', title: 'Order Confirmed', title_ar: 'تم تأكيد الطلب' },
  { key: 'in_courier', title: 'Handed Over to Courier', title_ar: 'تم التسليم لشركة الشحن' },
  { key: 'delivered', title: 'Delivered', title_ar: 'تم الاستلام بنجاح' },
];

function stepIndexForStatus(status) {
  switch (status) {
    case 'pending': return 0;
    case 'confirmed': return 1;
    case 'in_courier':
    case 'in_transit':
    case 'shipped':
    case 'out_for_delivery': return 2;
    case 'delivered': return 3;
    case 'cancelled': return 0;
    default: return 0;
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get('query') || searchParams.get('order_number') || searchParams.get('phone') || '').trim();
    if (!query) {
      return NextResponse.json({ success: false, message: 'Please enter an order number or phone number' });
    }

    // Real orders live in MySQL; the in-memory store only holds demo
    // data, so tracking read the DB first (it previously searched memory
    // only and reported "No matching order found" for every real order
    // once the warm instance that placed it was gone — found in the
    // 2026-12-04 sweep, JAW-6331).
    let order = null;
    if (db.hasDb) {
      try {
        const [rows] = await db.queryStrict(
          'SELECT * FROM orders WHERE LOWER(order_number) = LOWER(?) OR REPLACE(customer_phone, " ", "") = ? ORDER BY created_at DESC LIMIT 1',
          [query, query.replace(/\s+/g, '')]
        );
        if (rows && rows.length) order = mapOrderRow(rows[0]);
      } catch { /* fall through to the in-memory store */ }
    }
    if (!order) order = findOrder(query);
    if (!order) {
      // Phone search: find the most recent order for that phone.
      const q = query.replace(/\s+/g, '');
      order = getOrders().find((o) => (o.customer_phone || '').replace(/\s+/g, '') === q) || null;
    }
    if (!order) {
      return NextResponse.json({ success: false, message: 'No matching order found' });
    }

    const idx = stepIndexForStatus(order.status);
    const timeline = STEPS.map((s, i) => ({
      title: s.title,
      title_ar: s.title_ar,
      time: i <= idx ? order.created_at : 'Pending',
      completed: order.status !== 'cancelled' && i <= idx,
    }));

    return NextResponse.json({
      success: true,
      data: {
        id: order.id,
        order_number: order.order_number,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        status: order.status,
        courier_name: order.courier_name || '',
        courier_tracking_code: order.courier_tracking_code || '',
        tracking_code: order.courier_tracking_code || '',
        total_price: order.total_price,
        subtotal: order.subtotal,
        delivery_charge: order.delivery_charge,
        currency: order.currency,
        delivery_address: [order.address, order.city, order.district, order.country].filter(Boolean).join(', '),
        address: order.address,
        city: order.city,
        district: order.district,
        country: order.country,
        payment_method: order.payment_method,
        payment_status: order.payment_status,
        trx_id: order.trx_id || '',
        items: order.items || [],
        notes: order.notes || '',
        created_at: order.created_at,
        timeline,
      },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
