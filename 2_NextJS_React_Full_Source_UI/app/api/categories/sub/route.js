import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';
import { mapSubCategoryRow } from '@/lib/rows';

// Sub-categories live in the shared mock (db.getMockDb().subCategories) in
// mock mode and in the sub_categories table when a real DB is configured.
export async function GET(req) {
  const cacheHeaders = (req?.headers.get('cookie') || '').includes('jawali_admin_token')
    ? undefined
    : { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } };
  try {
    if (db.hasDb) {
      try {
        const [rows] = await db.queryStrict(
          'SELECT * FROM sub_categories ORDER BY sort_order ASC, id ASC'
        );
        return NextResponse.json({ success: true, data: rows.map(mapSubCategoryRow) }, cacheHeaders);
      } catch (err) {
        console.warn('sub-categories: DB read failed, using in-memory data:', err.message);
      }
    }
    return NextResponse.json({ success: true, data: db.getMockDb().subCategories }, cacheHeaders);
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    const newSub = {
      id: Date.now(),
      category_id: body.category_id || 1,
      name: body.name,
      name_ar: body.name_ar || body.name,
      slug: body.slug || body.name.toLowerCase().replace(/\s+/g, '-'),
    };
    if (body.sort_order !== undefined && body.sort_order !== null && body.sort_order !== '') {
      newSub.sort_order = Number(body.sort_order);
    }

    if (db.hasDb) {
      try {
        await db.queryStrict(
          'INSERT INTO sub_categories (id, category_id, name, name_ar, slug, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
          [newSub.id, newSub.category_id, newSub.name, newSub.name_ar, newSub.slug, newSub.sort_order ?? 0]
        );
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, data: { ...newSub, sort_order: newSub.sort_order ?? 0 } });
    }

    db.getMockDb().subCategories.push(newSub);
    return NextResponse.json({ success: true, data: newSub });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    const id = body.id;

    if (db.hasDb) {
      let existing = null;
      try {
        const [rows] = await db.queryStrict('SELECT * FROM sub_categories WHERE id = ?', [id]);
        existing = rows[0] || null;
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      if (!existing) {
        return NextResponse.json({ success: false, message: 'Subcategory not found' }, { status: 404 });
      }
      const keys = ['category_id', 'name', 'name_ar', 'slug', 'sort_order'].filter((k) => body[k] !== undefined);
      if (keys.length > 0) {
        try {
          await db.queryStrict(
            `UPDATE sub_categories SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
            [...keys.map((k) => body[k]), id]
          );
        } catch (err) {
          return NextResponse.json({ success: false, message: err.message }, { status: 500 });
        }
      }
      const [rows] = await db.queryStrict('SELECT * FROM sub_categories WHERE id = ?', [id]);
      return NextResponse.json({ success: true, data: mapSubCategoryRow(rows[0]) });
    }

    const subs = db.getMockDb().subCategories;
    const idx = subs.findIndex((s) => s.id?.toString() === id?.toString());
    if (idx === -1) {
      return NextResponse.json({ success: false, message: 'Subcategory not found' }, { status: 404 });
    }
    const { id: _ignored, ...updates } = body;
    subs[idx] = { ...subs[idx], ...updates };
    return NextResponse.json({ success: true, data: subs[idx] });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || '0';

    if (db.hasDb) {
      try {
        await db.queryStrict('DELETE FROM sub_categories WHERE id = ?', [id]);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: 'Subcategory deleted successfully' });
    }

    const subs = db.getMockDb().subCategories;
    const idx = subs.findIndex((s) => s.id?.toString() === id?.toString());
    if (idx !== -1) subs.splice(idx, 1);
    return NextResponse.json({ success: true, message: 'Subcategory deleted successfully' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
