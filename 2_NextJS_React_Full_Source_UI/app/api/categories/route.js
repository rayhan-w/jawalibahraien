import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';
import { shrinkDataUri, shrinkGallery } from '@/lib/serveImage';
import { ensureBilingual } from '@/lib/translateServer';
import { mapCategoryRow } from '@/lib/rows';

export const revalidate = 300;

export async function GET() {
  try {
    if (db.hasDb) {
      try {
        const [rows] = await db.queryStrict(
          `SELECT id, name, name_ar, slug, icon, sort_order, created_at,
                CASE WHEN image LIKE 'data:%'
                     THEN CONCAT('/api/categories/', id, '/image?v=', MD5(image))
                     ELSE image END AS image
           FROM categories ORDER BY sort_order ASC, id ASC`
        );
        return NextResponse.json({ success: true, data: rows.map(mapCategoryRow) }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } });
      } catch (err) {
        console.warn('categories: DB read failed, using in-memory data:', err.message);
      }
    }
    const mock = db.getMockDb();
    const sorted = [...mock.categories].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    return NextResponse.json({ success: true, data: sorted });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    body.image = await shrinkDataUri(body.image);
    // Same bilingual guarantee as products: fill the empty language side.
    await ensureBilingual(body, [['name', 'name_ar']]);
    const mock = db.getMockDb();
    const newCat = {
      id: body.id || Date.now(),
      name: body.name,
      name_ar: body.name_ar || '',
      slug: body.slug || body.name.toLowerCase().replace(/\s+/g, '-'),
      icon: body.icon || 'fa-tag',
      sort_order: body.sort_order || mock.categories.length + 1,
      image: typeof body.image === 'string' && body.image.startsWith('/api/categories/') ? null : body.image || null,
    };

    if (db.hasDb) {
      try {
        await db.queryStrict(
          'INSERT INTO categories (id, name, name_ar, slug, icon, sort_order, image) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [newCat.id, newCat.name, newCat.name_ar, newCat.slug, newCat.icon, newCat.sort_order, newCat.image]
        );
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, data: newCat });
    }

    mock.categories.push(newCat);
    return NextResponse.json({ success: true, data: newCat });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
