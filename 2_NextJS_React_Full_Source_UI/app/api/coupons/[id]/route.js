import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';
import { mapCouponRow } from '@/lib/rows';

export async function PUT(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    const body = await req.json();

    if (db.hasDb) {
      let existing = null;
      try {
        const [rows] = await db.queryStrict('SELECT * FROM coupons WHERE id = ?', [id]);
        existing = rows[0] || null;
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      if (!existing) {
        return NextResponse.json({ success: false, message: 'Coupon not found' }, { status: 404 });
      }
      const fields = {};
      if (body.code !== undefined) fields.code = String(body.code).toUpperCase();
      if (body.discount_type !== undefined) fields.discount_type = body.discount_type;
      if (body.discount_value !== undefined) fields.discount_value = Number(body.discount_value) || 0;
      if (body.min_spend !== undefined || body.min_order !== undefined) {
        fields.min_spend = Number(body.min_spend ?? body.min_order) || 0;
      }
      if (body.is_active !== undefined) {
        fields.is_active = body.is_active === true || body.is_active === 1 || body.is_active === '1' ? 1 : 0;
      }
      if (body.expiry_date !== undefined) fields.expiry_date = body.expiry_date || null;
      const keys = Object.keys(fields);
      if (keys.length > 0) {
        try {
          await db.queryStrict(
            `UPDATE coupons SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
            [...keys.map((k) => fields[k]), id]
          );
        } catch (err) {
          return NextResponse.json({ success: false, message: err.message }, { status: 500 });
        }
      }
      const [rows] = await db.queryStrict('SELECT * FROM coupons WHERE id = ?', [id]);
      return NextResponse.json({ success: true, data: mapCouponRow(rows[0]) });
    }

    const coupons = db.getMockDb().coupons;
    const idx = coupons.findIndex((c) => c.id?.toString() === id?.toString());
    if (idx === -1) {
      return NextResponse.json({ success: false, message: 'Coupon not found' }, { status: 404 });
    }
    const updates = { ...body };
    if (updates.is_active !== undefined) {
      updates.is_active = updates.is_active === true || updates.is_active === 1 || updates.is_active === '1' ? 1 : 0;
    }
    if (updates.min_order !== undefined && updates.min_spend === undefined) {
      updates.min_spend = Number(updates.min_order) || 0;
    }
    coupons[idx] = { ...coupons[idx], ...updates, id: coupons[idx].id };
    return NextResponse.json({ success: true, data: coupons[idx] });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    if (db.hasDb) {
      try {
        await db.queryStrict('DELETE FROM coupons WHERE id = ?', [id]);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: 'Coupon deleted successfully' });
    }
    const mock = db.getMockDb();
    mock.coupons = mock.coupons.filter((c) => c.id?.toString() !== id?.toString());
    return NextResponse.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
