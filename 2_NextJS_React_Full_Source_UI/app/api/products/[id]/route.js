import { NextResponse } from 'next/server';
import { requireAdmin, requireSuperadmin, getAdminFromRequest } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import db from '@/lib/db';
import { shrinkDataUri, shrinkGallery } from '@/lib/serveImage';
import { ensureBilingual, PRODUCT_TEXT_PAIRS } from '@/lib/translateServer';
import { mapProductRow, pickProductFields, round3 } from '@/lib/rows';

async function findDbProduct(id) {
  const [rows] = await db.queryStrict('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] ? mapProductRow(rows[0]) : null;
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (db.hasDb) {
      try {
        const product = await findDbProduct(id);
        if (product) {
          return NextResponse.json({ success: true, data: product });
        }
        return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
      } catch (err) {
        console.warn('product GET: DB read failed, using in-memory catalog:', err.message);
      }
    }
    const mock = db.getMockDb();
    const product = mock.products.find((p) => p.id?.toString() === id?.toString());
    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: product });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    const body = await req.json();
    body.image = await shrinkDataUri(body.image);
    if (body.gallery_images !== undefined) body.gallery_images = await shrinkGallery(body.gallery_images);

    if (db.hasDb) {
      let existing;
      try {
        existing = await findDbProduct(id);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      if (!existing) {
        return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
      }
      const fields = pickProductFields(body);
      // Gallery guard: never let an empty gallery value overwrite a stored
      // non-empty gallery (a light list payload once caused exactly that).
      if (fields.gallery_images !== undefined) {
        const g = fields.gallery_images;
        const isEmpty = !g || (typeof g === 'string' && (g.trim() === '' || g.trim() === '[]'));
        if (isEmpty) {
          const [rawRows] = await db.queryStrict('SELECT gallery_images FROM products WHERE id = ?', [id]);
          const raw = rawRows && rawRows[0] && rawRows[0].gallery_images;
          if (raw && String(raw).trim() !== '' && String(raw).trim() !== '[]') {
            delete fields.gallery_images;
          }
        }
      }
      // Server-side bilingual guarantee (same rule as product create):
      // judge each text pair on the MERGED row (existing + this update);
      // if one language is filled and the other is empty, translate it
      // here and include it in the update. This also backfills older
      // products the next time they are saved for any reason.
      {
        const merged = { ...existing, ...fields };
        await ensureBilingual(merged, PRODUCT_TEXT_PAIRS);
        for (const [enKey, arKey] of PRODUCT_TEXT_PAIRS) {
          if (merged[arKey] && String(merged[arKey]).trim() && String(merged[arKey]) !== String(existing[arKey] ?? '')) {
            fields[arKey] = merged[arKey];
          }
          if (merged[enKey] && String(merged[enKey]).trim() && String(merged[enKey]) !== String(existing[enKey] ?? '')) {
            fields[enKey] = merged[enKey];
          }
        }
      }
      const keys = Object.keys(fields);
      if (keys.length > 0) {
        const assignments = keys.map((k) => `${k} = ?`).join(', ');
        try {
          await db.queryStrict(
            `UPDATE products SET ${assignments} WHERE id = ?`,
            [...keys.map((k) => fields[k]), id]
          );
        } catch (err) {
          return NextResponse.json({ success: false, message: err.message }, { status: 500 });
        }
      }
      const updated = await findDbProduct(id);
      await logActivity(getAdminFromRequest(req)?.username, 'product.update', updated?.title || id);
      return NextResponse.json({ success: true, data: updated });
    }

    const mock = db.getMockDb();
    const idx = mock.products.findIndex((p) => p.id?.toString() === id?.toString());
    if (idx === -1) {
      return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
    }
    const updates = { ...body };
    // Keep money/category fields clean on update: round to 3 decimals and
    // store category_id as the numeric id (the admin list matches strictly).
    if (updates.price !== undefined && updates.price !== null && updates.price !== '') {
      updates.price = round3(updates.price);
    }
    if (updates.old_price !== undefined && updates.old_price !== null && updates.old_price !== '') {
      updates.old_price = round3(updates.old_price);
    }
    if (updates.cost_price !== undefined && updates.cost_price !== null && updates.cost_price !== '') {
      updates.cost_price = round3(updates.cost_price);
    }
    if (updates.category_id !== undefined && updates.category_id !== null && updates.category_id !== '') {
      updates.category_id = Number(updates.category_id);
    }
    mock.products[idx] = { ...mock.products[idx], ...updates };
    await ensureBilingual(mock.products[idx], PRODUCT_TEXT_PAIRS);
    await logActivity(getAdminFromRequest(req)?.username, 'product.update', mock.products[idx]?.title || id);
    return NextResponse.json({ success: true, data: mock.products[idx] });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const denied = requireSuperadmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    if (db.hasDb) {
      try {
        await db.queryStrict('DELETE FROM products WHERE id = ?', [id]);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      await logActivity(getAdminFromRequest(req)?.username, 'product.delete', id);
      return NextResponse.json({ success: true, message: 'Product deleted' });
    }
    const mock = db.getMockDb();
    mock.products = mock.products.filter((p) => p.id?.toString() !== id?.toString());
    await logActivity(getAdminFromRequest(req)?.username, 'product.delete', id);
    return NextResponse.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
