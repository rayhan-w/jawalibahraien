import { NextResponse } from 'next/server';
import db, { hasDb } from '@/lib/db';
import { getOrders, addOrder } from '@/lib/store';
import { mapOrderRow } from '@/lib/rows';
import { sendServerPurchase } from '@/lib/serverTrack';
import { customerFromRequest } from '@/lib/customerAuth';

const round3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;

async function loadSettings() {
  try {
    const [rows] = await db.query('SELECT setting_key, setting_value FROM settings');
    const obj = {};
    if (rows && rows.length > 0) {
      rows.forEach((r) => {
        obj[r.setting_key] = r.setting_value;
      });
      return obj;
    }
  } catch {}
  return db.getMockDb().settings || {};
}

function parseZones(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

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
    let delivery_charge =
      body.delivery_charge != null
        ? round3(body.delivery_charge)
        : body.deliveryCharge != null
          ? round3(body.deliveryCharge)
          : 1.5;
    let delivery_zone = body.delivery_zone || '';
    // Server-side zone pricing: if a delivery zone matches, its charge wins
    // over any client-sent charge.
    try {
      const settings = await loadSettings();
      const zones = parseZones(settings.delivery_zones);
      const requestedZone = body.delivery_zone || body.deliveryZoneName || '';
      if (requestedZone && zones.length > 0) {
        const match = zones.find(
          (z) => z && z.name && String(z.name).toLowerCase() === String(requestedZone).toLowerCase()
        );
        if (match) {
          delivery_charge = round3(match.charge);
          delivery_zone = match.name;
        }
      }
    } catch {}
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
      delivery_zone,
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
          `INSERT INTO orders (order_number, customer_name, customer_phone, address, city, district, delivery_zone, country, subtotal, delivery_charge, total_price, currency, payment_method, payment_status, trx_id, status, courier_tracking_code, notes, items, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            newOrder.order_number, newOrder.customer_name, newOrder.customer_phone, newOrder.address,
            newOrder.city, newOrder.district, newOrder.delivery_zone, newOrder.country, newOrder.subtotal, newOrder.delivery_charge,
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

    // Link the order to the logged-in customer (verified from the session
    // cookie — never from the request body). Separate safe UPDATE: if the
    // customer_id column is not migrated yet this silently no-ops, and
    // guest orders simply stay unlinked.
    try {
      const session = customerFromRequest(req);
      if (session && hasDb) {
        await db.query('UPDATE orders SET customer_id = ? WHERE order_number = ?', [
          session.sub,
          newOrder.order_number,
        ]);
      }
    } catch {}

    sendServerPurchase(newOrder).catch(() => {});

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
