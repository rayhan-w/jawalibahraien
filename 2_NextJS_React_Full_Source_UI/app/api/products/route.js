import { NextResponse } from 'next/server';
import { requireAdmin, getAdminFromRequest } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import db from '@/lib/db';
import { shrinkDataUri, shrinkGallery } from '@/lib/serveImage';
import { ensureBilingual, PRODUCT_TEXT_PAIRS } from '@/lib/translateServer';
import { mapProductRow, pickProductFields, round3 } from '@/lib/rows';

// Product list source: the real MySQL DB when configured (db.hasDb), the
// in-memory mock otherwise. A failed DB read falls back to the mock with a
// warning so the storefront never hard-crashes.
async function loadProducts() {
  const mock = db.getMockDb();
  if (db.hasDb) {
    try {
      // Explicit columns, no gallery_images, and image already rewritten
      // to its versioned /image URL in SQL: SELECT * dragged every
      // product's base64 photo + gallery out of the DB on each list
      // request (321 products = tens of MB) even for limit=24.
      const [rows] = await db.queryStrict(
        `SELECT id, title, title_ar, brand, sku, price, old_price, cost_price,
                stock, badge, badge_ar,
                CASE WHEN image LIKE 'data:%'
                     THEN CONCAT('/api/products/', id, '/image?v=', MD5(image))
                     ELSE image END AS image,
                rating, reviews_count, category_id, sub_category, is_featured,
                is_bestseller, is_new, is_active, sort_order, views,
                description, description_ar, short_description,
                short_description_ar, features, features_ar, warranty, colors,
                sizes, \`condition\`, created_at, updated_at
           FROM products`
      );
      // List payloads must stay light: gallery images are stored as base64
      // data URIs and once made this response ~4.7 MB. The key is OMITTED
      // (not emptied): the admin form treats a missing gallery_images as
      // "fetch the full product" and merges the real gallery — returning
      // '[]' here made edit-saves overwrite stored galleries with empty.
      return rows.map((r) => {
        const p = mapProductRow(r);
        delete p.gallery_images;
        return p;
      });
    } catch (err) {
      console.warn('products: DB read failed, using in-memory catalog:', err.message);
    }
  }
  return [...mock.products];
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const filter = searchParams.get('filter');
    const sort = searchParams.get('sort');
    // Default cap is high: the catalogue passed 50 products on 2026-12-04
    // and the old default of 50 silently hid every product after the 50th
    // from the storefront. Callers that need a small page pass limit=.
    const limit = parseInt(searchParams.get('limit') || '1000', 10);
    const offset = Math.max(0, parseInt(searchParams.get('offset') || '0', 10) || 0);
    const light = searchParams.get('light') === '1';

    let items = await loadProducts();

    // Search filter
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      const keywords = q.split(/\s+/).filter(Boolean);
      items = items.filter((p) => {
        const title = (p.title || '').toLowerCase();
        const titleAr = (p.title_ar || '').toLowerCase();
        const brand = (p.brand || '').toLowerCase();
        const cat = (p.sub_category || '').toLowerCase();
        const combined = `${title} ${titleAr} ${brand} ${cat}`;
        return keywords.every((kw) => combined.includes(kw));
      });
    }

    // Category filter. The storefront sends the category SLUG (e.g.
    // 'solar-portable-power-bank'), other callers send the numeric id.
    // The old code compared the incoming value straight against
    // category_id, so a slug never matched and every category page
    // showed "No products found" (reproduced live 2026-12-04: slug ->
    // total 0, id -> total 27). Resolve slug/name to the id first.
    if (category) {
      let catId = /^\d+$/.test(category) ? category : null;
      if (!catId && db.hasDb) {
        try {
          const [cats] = await db.queryStrict('SELECT id, name, slug FROM categories');
          const wanted = category.trim().toLowerCase();
          const hit = cats.find(
            (c) =>
              (c.slug || '').toLowerCase() === wanted ||
              (c.name || '').toLowerCase() === wanted
          );
          if (hit) catId = String(hit.id);
        } catch { /* keep the sub_category fallback below */ }
      }
      items = items.filter(
        (p) =>
          p.sub_category === category ||
          (catId !== null && p.category_id?.toString() === catId)
      );
    }

    // Subcategory filter. ProductsClient sends ?subcategory=<slug>;
    // products store the subcategory NAME in sub_category, so resolve
    // the slug to its name (this param was previously ignored entirely).
    const subcategory = searchParams.get('subcategory') || searchParams.get('sub_category');
    if (subcategory) {
      let subName = subcategory;
      if (db.hasDb) {
        try {
          const [subs] = await db.queryStrict('SELECT name, slug FROM sub_categories');
          const wanted = subcategory.trim().toLowerCase();
          const hit = subs.find(
            (s) =>
              (s.slug || '').toLowerCase() === wanted ||
              (s.name || '').toLowerCase() === wanted
          );
          if (hit) subName = hit.name;
        } catch { /* compare against the raw value */ }
      }
      // Products store sub_category inconsistently: some rows carry the
      // subcategory NAME ('solar powerbank'), newer ones its SLUG
      // ('solar-powerbank'). Accept the raw param, the resolved name
      // and the slugified name so both sets of rows match.
      const wantedSub = (subName || '').trim().toLowerCase();
      const wantedRaw = subcategory.trim().toLowerCase();
      const wantedSlug = wantedSub.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      items = items.filter((p) => {
        const v = (p.sub_category || '').trim().toLowerCase();
        return v === wantedRaw || v === wantedSub || v === wantedSlug;
      });
    }

    // Brand filter (e.g. ?brand=porodo — matches brand name or its URL slug)
    const brandParam = searchParams.get('brand');
    if (brandParam) {
      const wanted = brandParam.trim().toLowerCase();
      const wantedSlug = wanted.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      items = items.filter((p) => {
        const b = (p.brand || '').trim().toLowerCase();
        const bSlug = b.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        return b === wanted || bSlug === wantedSlug;
      });
    }

    // Tab Filters
    if (filter === 'new_arrivals') {
      items = items.filter((p) => p.is_new === 1);
    } else if (filter === 'offers') {
      items = items.filter((p) => p.old_price && p.old_price > p.price);
    } else if (filter === 'bestsellers') {
      items = items.filter((p) => p.is_bestseller === 1);
    }

    // Sorting
    // Every storefront sort dropdown sends price_asc / price_desc; the
    // API only understood price_low / price_high, so price sorting
    // silently never worked (sweep 2026-12-04). Accept both spellings.
    if (sort === 'price_low' || sort === 'price_asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_high' || sort === 'price_desc') {
      items.sort((a, b) => b.price - a.price);
    } else {
      items.sort((a, b) => (a.sort_order || 999) - (b.sort_order || 999));
    }

    let page = items.slice(offset, offset + limit);
    if (light) {
      // Card/search payloads do not need the long text fields. With full
      // EN+AR descriptions and feature lists the list response had grown
      // to ~192 KB for 50 products; light mode drops it to card data only.
      const HEAVY = ['description', 'description_ar', 'features', 'features_ar', 'short_description', 'short_description_ar', 'warranty', 'colors', 'sizes', 'cost_price'];
      page = page.map((p) => {
        const out = { ...p };
        for (const k of HEAVY) delete out[k];
        return out;
      });
    }
    const isAdminReq = (req.headers.get('cookie') || '').includes('jawali_admin_token');
    return NextResponse.json(
      { success: true, data: page, total: items.length },
      isAdminReq
        ? undefined
        : { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    );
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
    if (body.gallery_images !== undefined) body.gallery_images = await shrinkGallery(body.gallery_images);
    // Server-side guarantee: a new product never saves without Arabic
    // (the form's browser translation can silently fail on the owner's
    // network; the API fills any empty language side itself).
    await ensureBilingual(body, PRODUCT_TEXT_PAIRS);
    const mock = db.getMockDb();
    const newProduct = {
      id: body.id || Date.now(),
      title: body.title,
      title_ar: body.title_ar || '',
      brand: body.brand || 'Jawaly',
      sku: body.sku || '',
      price: round3(body.price || 0),
      old_price: body.old_price ? round3(body.old_price) : null,
      cost_price: body.cost_price ? round3(body.cost_price) : null,
      stock: Number(body.stock || 10),
      badge: body.badge || '',
      image: body.image || '/logo.PNG',
      rating: body.rating !== undefined && body.rating !== '' && body.rating !== null
        ? Number(body.rating)
        : 4.8,
      reviews_count: body.reviews_count !== undefined && body.reviews_count !== '' && body.reviews_count !== null
        ? Number(body.reviews_count)
        : 0,
      category_id: body.category_id ? Number(body.category_id) : 1,
      sub_category: body.sub_category || '',
      is_featured: body.is_featured ? 1 : 0,
      is_bestseller: body.is_bestseller ? 1 : 0,
      is_new: body.is_new ? 1 : 0,
      sort_order: body.sort_order || 1,
      views: 1,
      description: body.description || '',
      description_ar: body.description_ar || '',
    };

    if (db.hasDb) {
      // Persist EVERY field the admin form sends (badge_ar, gallery_images,
      // features, condition, ...) so nothing is lost on redeploy/restart.
      const fields = pickProductFields(
        { ...body, ...newProduct, views: newProduct.views },
        { forInsert: true }
      );
      const fullProduct = { id: newProduct.id, ...fields };
      const columns = ['id', ...Object.keys(fields)];
      const placeholders = columns.map(() => '?').join(', ');
      try {
        await db.queryStrict(
          `INSERT INTO products (${columns.join(', ')}) VALUES (${placeholders})`,
          columns.map((c) => fullProduct[c])
        );
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      await logActivity(getAdminFromRequest(req)?.username, 'product.create', newProduct.title);
      return NextResponse.json({ success: true, data: fullProduct });
    }

    mock.products.unshift(newProduct);
    await logActivity(getAdminFromRequest(req)?.username, 'product.create', newProduct.title);
    return NextResponse.json({ success: true, data: newProduct });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
