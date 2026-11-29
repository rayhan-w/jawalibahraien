import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getOrders } from '@/lib/store';
import { requireAdmin, getAdminFromRequest } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import { mapOrderRow, ORDER_UPDATE_COLUMNS } from '@/lib/rows';

function findById(id) {
  return getOrders().find(
    (o) => o.id?.toString() === id?.toString() || (o.order_number || '').toLowerCase() === String(id).toLowerCase()
  );
}

async function findDbOrder(id) {
  const numId = Number(id);
  const [rows] = await db.queryStrict(
    'SELECT * FROM orders WHERE order_number = ? OR id = ? LIMIT 1',
    [String(id), Number.isNaN(numId) ? -1 : numId]
  );
  return rows[0] ? mapOrderRow(rows[0]) : null;
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (db.hasDb) {
      try {
        const dbOrder = await findDbOrder(id);
        if (dbOrder) {
          return NextResponse.json({ success: true, data: dbOrder });
        }
      } catch (err) {
        console.warn('order GET: DB read failed, using in-memory data:', err.message);
      }
    }
    const order = findById(id);
    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: order });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

async function updateOrder(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    const body = await req.json();
    const { id: _ignore, ...updates } = body || {};

    if (db.hasDb) {
      let dbOrder = null;
      try {
        dbOrder = await findDbOrder(id);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      if (dbOrder) {
        // Alias handling mirrors the in-memory behaviour.
        const fields = {};
        for (const key of ORDER_UPDATE_COLUMNS) {
          if (updates[key] !== undefined) fields[key] = updates[key];
        }
        if (updates.items !== undefined) {
          fields.items = JSON.stringify(updates.items);
        }
        if (updates.tracking_code && !updates.courier_tracking_code) {
          fields.courier_tracking_code = updates.tracking_code;
        }
        if (updates.consignment_id && !updates.courier_tracking_code) {
          fields.courier_tracking_code = updates.consignment_id;
        }
        const keys = Object.keys(fields);
        if (keys.length > 0) {
          try {
            await db.queryStrict(
              `UPDATE orders SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
              [...keys.map((k) => fields[k]), dbOrder.id]
            );
          } catch (err) {
            return NextResponse.json({ success: false, message: err.message }, { status: 500 });
          }
        }
        const updated = await findDbOrder(dbOrder.id);
        const data = { ...updated, ...updates };
        if (updates.tracking_code && !updates.courier_tracking_code) data.courier_tracking_code = updates.tracking_code;
        if (updates.consignment_id && !updates.courier_tracking_code) data.courier_tracking_code = updates.consignment_id;
        data.id = dbOrder.id;
        if (body.status !== undefined) {
          await logActivity(getAdminFromRequest(req)?.username, 'order.status', `${dbOrder.order_number || dbOrder.id} → ${body.status}`);
        }
        return NextResponse.json({
          success: true,
          message: `Order #${dbOrder.order_number} updated successfully`,
          data,
        });
      }
      // Not in the DB (e.g. its original insert failed) — fall through to the
      // in-memory store below so the update is not lost.
    }

    const order = findById(id);
    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found' }, { status: 404 });
    }
    Object.assign(order, updates);
    if (updates.tracking_code && !updates.courier_tracking_code) order.courier_tracking_code = updates.tracking_code;
    if (updates.consignment_id && !updates.courier_tracking_code) order.courier_tracking_code = updates.consignment_id;
    if (body.status !== undefined) {
      await logActivity(getAdminFromRequest(req)?.username, 'order.status', `${order.order_number || order.id} → ${body.status}`);
    }
    return NextResponse.json({
      success: true,
      message: `Order #${order.order_number} updated successfully`,
      data: order,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req, ctx) {
  return updateOrder(req, ctx);
}

export async function PATCH(req, ctx) {
  return updateOrder(req, ctx);
}

export async function DELETE(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;

    if (db.hasDb) {
      let dbOrder = null;
      try {
        dbOrder = await findDbOrder(id);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      if (dbOrder) {
        try {
          await db.queryStrict('DELETE FROM orders WHERE id = ?', [dbOrder.id]);
        } catch (err) {
          return NextResponse.json({ success: false, message: err.message }, { status: 500 });
        }
        return NextResponse.json({
          success: true,
          message: `Order #${dbOrder.order_number} deleted successfully`,
          data: dbOrder,
        });
      }
    }

    const orders = getOrders();
    const idx = orders.findIndex(
      (o) => o.id?.toString() === id?.toString() || (o.order_number || '').toLowerCase() === String(id).toLowerCase()
    );
    if (idx === -1) {
      return NextResponse.json({ success: false, message: 'Order not found' }, { status: 404 });
    }
    const [removed] = orders.splice(idx, 1);
    return NextResponse.json({ success: true, message: `Order #${removed.order_number} deleted successfully`, data: removed });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
