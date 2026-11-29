import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';

// POST /api/products/reorder
// Body: { action: 'swap', id, target_id } | { action: 'pin_to_top', id }
// Used by the admin product list move-up/move-down and pin-to-top controls.
export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    const { action, id, target_id } = body || {};

    if (db.hasDb) {
      try {
        if (action === 'swap') {
          const [rows] = await db.queryStrict(
            'SELECT id, sort_order FROM products WHERE id IN (?, ?)',
            [id, target_id]
          );
          const a = rows.find((r) => r.id?.toString() === id?.toString());
          const b = rows.find((r) => r.id?.toString() === target_id?.toString());
          if (!a || !b) {
            return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
          }
          await db.queryStrict('UPDATE products SET sort_order = ? WHERE id = ?', [b.sort_order, a.id]);
          await db.queryStrict('UPDATE products SET sort_order = ? WHERE id = ?', [a.sort_order, b.id]);
        } else if (action === 'pin_to_top') {
          const [rows] = await db.queryStrict('SELECT MIN(sort_order) AS min_order FROM products');
          let minOrder = Number(rows[0]?.min_order ?? 1);
          // The list sorter treats sort_order 0 as "unset", so the pinned
          // product needs a value >= 1 that is below every other product.
          if (minOrder <= 1) {
            await db.queryStrict('UPDATE products SET sort_order = sort_order + 100');
            minOrder += 100;
          }
          await db.queryStrict('UPDATE products SET sort_order = ? WHERE id = ?', [minOrder - 1, id]);
        } else {
          return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
        }
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: 'Product order updated' });
    }

    const mock = db.getMockDb();
    if (action === 'swap') {
      const a = mock.products.find((p) => p.id?.toString() === id?.toString());
      const b = mock.products.find((p) => p.id?.toString() === target_id?.toString());
      if (!a || !b) {
        return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
      }
      const tmp = a.sort_order;
      a.sort_order = b.sort_order;
      b.sort_order = tmp;
    } else if (action === 'pin_to_top') {
      const target = mock.products.find((p) => p.id?.toString() === id?.toString());
      if (!target) {
        return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
      }
      let minOrder = Math.min(...mock.products.map((p) => p.sort_order || 999));
      if (minOrder <= 1) {
        mock.products.forEach((p) => {
          p.sort_order = (p.sort_order || 999) + 100;
        });
        minOrder += 100;
      }
      target.sort_order = minOrder - 1;
    } else {
      return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
    }
    return NextResponse.json({ success: true, message: 'Product order updated' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
