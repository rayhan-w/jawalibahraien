import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';

// POST /api/categories/sub/reorder
// Body: { category_id, items: [{ id, sort_order }, ...] }
export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { items } = await req.json();
    if (!Array.isArray(items)) {
      return NextResponse.json({ success: false, message: 'Invalid items payload' }, { status: 400 });
    }

    if (db.hasDb) {
      try {
        for (let index = 0; index < items.length; index++) {
          const it = items[index];
          const order = it.sort_order !== undefined && it.sort_order !== null ? Number(it.sort_order) : index + 1;
          await db.queryStrict('UPDATE sub_categories SET sort_order = ? WHERE id = ?', [order, it.id]);
        }
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: 'Subcategories reordered successfully' });
    }

    const subs = db.getMockDb().subCategories;
    items.forEach((it, index) => {
      const found = subs.find((s) => s.id?.toString() === it.id?.toString());
      if (found) {
        found.sort_order = it.sort_order !== undefined && it.sort_order !== null ? Number(it.sort_order) : index + 1;
      }
    });
    return NextResponse.json({ success: true, message: 'Subcategories reordered successfully' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
