import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { brandsFromProducts, brandSlug } from '@/lib/brand';

export const revalidate = 300;

// Brands with logos. Source of truth is the `brands` table (managed from
// Admin → Brands); product counts are merged in by brand slug. If the table
// is empty/missing, brands are derived from products (previous behaviour).

function publicLogo(row) {
  if (!row.logo) return '';
  if (String(row.logo).startsWith('data:')) return `/api/brands/${row.id}/logo`;
  return row.logo;
}

export async function loadBrands() {
  // When a real DB is configured, never fall back to the demo catalog for
  // counts — a failed read must show 0, not fake numbers.
  let products = db.hasDb ? [] : db.getMockDb().products;
  if (db.hasDb) {
    try {
      const [rows] = await db.query(
        `SELECT brand,
                CASE WHEN image LIKE 'data:%'
                     THEN CONCAT('/api/products/', id, '/image?v=', MD5(image))
                     ELSE image END AS image
           FROM products`
      );
      if (rows && rows.length > 0) products = rows;
    } catch (err) {
      console.warn('brands: product read failed', err.message);
    }
  }
  const derived = brandsFromProducts(products);
  const derivedBySlug = new Map(derived.map((b) => [b.slug, b]));

  if (db.hasDb) {
    try {
      const [rows] = await db.query(
        `SELECT id, name, name_ar, slug, sort_order,
                CASE WHEN logo LIKE 'data:%'
                     THEN CONCAT('/api/brands/', id, '/logo')
                     ELSE logo END AS logo
           FROM brands WHERE is_active = 1 ORDER BY sort_order ASC, name ASC`
      );
      if (rows && rows.length > 0) {
        return rows.map((r) => {
          const d = derivedBySlug.get(r.slug);
          const logo = publicLogo(r);
          return {
            id: r.id,
            name: r.name,
            name_ar: r.name_ar || '',
            slug: r.slug,
            logo,
            image: logo || (d ? d.image : ''),
            count: d ? d.count : 0,
            sort_order: r.sort_order,
          };
        });
      }
    } catch (err) {
      console.warn('brands: table read failed, deriving from products', err.message);
    }
  }
  return derived.map((b) => ({ ...b, logo: '', name_ar: '' }));
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    // Admin list: /api/brands?admin=1 (cookie-protected) — includes inactive
    // brands and the stored logo so the admin form can edit them.
    if (searchParams.get('admin') === '1' && !requireAdmin(req) && db.hasDb) {
      const [rows] = await db.query('SELECT * FROM brands ORDER BY sort_order ASC, name ASC');
      return NextResponse.json({
        success: true,
        data: rows.map((r) => ({ ...r, logo_url: publicLogo(r) })),
      });
    }
    return NextResponse.json({ success: true, data: await loadBrands() }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

// ---- Admin CRUD (protected by requireAdmin, same pattern as banners) ----

export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    if (!name) return NextResponse.json({ success: false, message: 'Brand name is required' }, { status: 400 });
    const slug = brandSlug(body.slug || name);
    const id = Date.now();
    if (db.hasDb) {
      await db.queryStrict(
        'INSERT INTO brands (id, name, name_ar, slug, logo, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, name, body.name_ar || null, slug, body.logo || null, Number(body.sort_order) || 0, body.is_active === false ? 0 : 1]
      );
    }
    return NextResponse.json({ success: true, data: { id, name, slug } });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    if (!body.id) return NextResponse.json({ success: false, message: 'Brand id is required' }, { status: 400 });
    const name = String(body.name || '').trim();
    const slug = brandSlug(body.slug || name);
    if (db.hasDb) {
      // Logo guard (same loss pattern as product images, fixed for
      // products in fabf09b): an edit that sends no logo, or sends back
      // the public /api/brands/<id>/logo URL the list displays, must
      // never overwrite the stored logo bytes. Samsung/Anker/Generic
      // logos were lost this way and had to be re-uploaded 2026-12-04.
      let logo = body.logo || null;
      if (!logo || String(logo).startsWith('/api/brands/')) {
        const [cur] = await db.queryStrict('SELECT logo FROM brands WHERE id = ?', [body.id]);
        if (cur && cur.length && cur[0].logo) logo = cur[0].logo;
      }
      await db.queryStrict(
        'UPDATE brands SET name = ?, name_ar = ?, slug = ?, logo = ?, sort_order = ?, is_active = ? WHERE id = ?',
        [name, body.name_ar || null, slug, logo, Number(body.sort_order) || 0, body.is_active === false ? 0 : 1, body.id]
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, message: 'Brand id is required' }, { status: 400 });
    if (db.hasDb) {
      await db.queryStrict('DELETE FROM brands WHERE id = ?', [id]);
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
