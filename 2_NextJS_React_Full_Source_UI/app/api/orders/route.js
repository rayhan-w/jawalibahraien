import { NextResponse } from 'next/server';
import db, { hasDb } from '@/lib/db';
import { getOrders, addOrder } from '@/lib/store';
import { mapOrderRow } from '@/lib/rows';

const round3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    if (hasDb) {
      try {
        let sql = 'SELECT * FROM orders';
        const params = [];
        if (status && status !== 'all') {
          sql += ' WHERE status = ?';
          params.push(status);
        }
        sql += ' ORDER BY created_at DESC';
        const [rows] = await db.queryStrict(sql, params);
        return NextResponse.json({ success: true, data: rows.map(mapOrderRow) });
      } catch (err) {
        console.warn('orders: DB read failed, using in-memory data:', err.message);
      }
    }

    let list = [...getOrders()];
    if (status && status !== 'all') {
      list = list.filter((o) => o.status === status);
    }
    return NextResponse.json({ success: true, data: list });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];
    // Server-side totals: never trust client-supplied totals.
    const subtotal = round3(
      items.reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty ?? it.quantity) || 1), 0)
    );
    const delivery_charge =
      body.delivery_charge != null
        ? round3(body.delivery_charge)
        : body.deliveryCharge != null
          ? round3(body.deliveryCharge)
          : 1.5;
    const total_price = round3(subtotal + delivery_charge);
    const orderNum = `JAW-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: Date.now(),
      order_number: orderNum,
      customer_name: body.customer_name || body.name || 'Guest Customer',
      customer_phone: body.customer_phone || body.phone,
      address: body.address || '',
      city: body.city || '',
      district: body.district || 'Capital Governorate',
      country: body.country || 'Bahrain',
      total_price,
      subtotal,
      delivery_charge,
      currency: body.currency || 'BHD',
      payment_method: body.payment_method || body.paymentMethod || 'cod',
      payment_status: body.payment_status || (body.payment_method === 'cod' ? 'unpaid' : 'pending'),
      trx_id: body.trx_id || body.trxId || '',
      status: 'pending',
      courier_tracking_code: `BHR-TRK-${Math.floor(100000 + Math.random() * 900000)}`,
      notes: body.notes || '',
      items,
      created_at: new Date().toISOString(),
    };

    addOrder(newOrder);

    if (hasDb) {
      try {
        const [result] = await db.queryStrict(
          `INSERT INTO orders (order_number, customer_name, customer_phone, address, city, district, country, subtotal, delivery_charge, total_price, currency, payment_method, payment_status, trx_id, status, courier_tracking_code, notes, items, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            newOrder.order_number, newOrder.customer_name, newOrder.customer_phone, newOrder.address,
            newOrder.city, newOrder.district, newOrder.country, newOrder.subtotal, newOrder.delivery_charge,
            newOrder.total_price, newOrder.currency, newOrder.payment_method, newOrder.payment_status,
            newOrder.trx_id, newOrder.status, newOrder.courier_tracking_code, newOrder.notes,
            JSON.stringify(newOrder.items), new Date(newOrder.created_at),
          ]
        );
        const orderDbId = result?.insertId;
        if (orderDbId) {
          for (const it of newOrder.items) {
            await db.queryStrict(
              `INSERT INTO order_items (order_id, product_id, title, price, quantity, image) VALUES (?, ?, ?, ?, ?, ?)`,
              [orderDbId, it.id || null, it.title || '', Number(it.price) || 0, Number(it.qty ?? it.quantity) || 1, it.image || null]
            );
          }
        }
      } catch (e) {
        console.warn('Order DB insert failed (in-memory order kept):', e.message);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Order created successfully',
      data: newOrder,
      orderNumber: newOrder.order_number,
      orderId: newOrder.id,
      phone: newOrder.customer_phone,
      items: newOrder.items,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
