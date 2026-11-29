import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';
import { mapCouponRow } from '@/lib/rows';

// Coupon list source: the coupons table when a real DB is configured, the
// shared in-memory mock otherwise. A failed DB read falls back to the mock.
async function loadCoupons() {
  if (db.hasDb) {
    try {
      const [rows] = await db.queryStrict('SELECT * FROM coupons ORDER BY id ASC');
      return rows.map(mapCouponRow);
    } catch (err) {
      console.warn('coupons: DB read failed, using in-memory data:', err.message);
    }
  }
  return db.getMockDb().coupons;
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const total = parseFloat(searchParams.get('total') || '0');
    const coupons = await loadCoupons();

    if (code) {
      const match = coupons.find(
        (c) => c.code.toLowerCase() === code.trim().toLowerCase() && c.is_active
      );
      if (!match) {
        return NextResponse.json({ success: false, message: 'Invalid or expired coupon code' });
      }
      if (total < match.min_spend) {
        return NextResponse.json({
          success: false,
          message: `Minimum order amount of ${match.min_spend} is required for this coupon`,
        });
      }
      let discountAmount = 0;
      if (match.discount_type === 'percentage') {
        discountAmount = (total * match.discount_value) / 100;
      } else {
        discountAmount = match.discount_value;
      }
      return NextResponse.json({
        success: true,
        discount: discountAmount,
        coupon: match,
      });
    }

    return NextResponse.json({ success: true, data: coupons });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();

    if (db.hasDb) {
      const newCoupon = {
        id: Date.now(),
        code: body.code.toUpperCase(),
        discount_type: body.discount_type || 'flat',
        discount_value: Number(body.discount_value || 0),
        min_spend: Number(body.min_spend ?? body.min_order ?? 0),
        is_active: 1,
        expiry_date: body.expiry_date || null,
      };
      try {
        await db.queryStrict(
          'INSERT INTO coupons (id, code, discount_type, discount_value, min_spend, is_active, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [newCoupon.id, newCoupon.code, newCoupon.discount_type, newCoupon.discount_value, newCoupon.min_spend, newCoupon.is_active, newCoupon.expiry_date]
        );
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, data: mapCouponRow(newCoupon) });
    }

    const newCoupon = {
      id: Date.now(),
      code: body.code.toUpperCase(),
      discount_type: body.discount_type || 'flat',
      discount_value: Number(body.discount_value || 0),
      min_spend: Number(body.min_spend || 0),
      is_active: 1,
    };
    db.getMockDb().coupons.push(newCoupon);
    return NextResponse.json({ success: true, data: newCoupon });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
