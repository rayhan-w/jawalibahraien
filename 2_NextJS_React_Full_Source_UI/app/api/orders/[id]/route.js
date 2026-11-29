import { NextResponse } from 'next/server';
import { getOrders } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';

function findById(id) {
  return getOrders().find(
    (o) => o.id?.toString() === id?.toString() || (o.order_number || '').toLowerCase() === String(id).toLowerCase()
  );
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;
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
    const order = findById(id);
    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found' }, { status: 404 });
    }
    const { id: _ignore, ...updates } = body || {};
    Object.assign(order, updates);
    if (updates.tracking_code && !updates.courier_tracking_code) order.courier_tracking_code = updates.tracking_code;
    if (updates.consignment_id && !updates.courier_tracking_code) order.courier_tracking_code = updates.consignment_id;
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
