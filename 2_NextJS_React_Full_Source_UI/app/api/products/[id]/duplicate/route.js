import { NextResponse } from 'next/server';
import { requireAdmin, getAdminFromRequest } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import db from '@/lib/db';
import { mapProductRow, pickProductFields } from '@/lib/rows';

async function findDbProduct(id) {
  const [rows] = await db.queryStrict('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] ? mapProductRow(rows[0]) : null;
}

export async function POST(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    let source = null;
    if (db.hasDb) {
      try {
        source = await findDbProduct(id);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      if (!source) return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
    } else {
      const mock = db.getMockDb();
      source = mock.products.find((p) => p.id?.toString() === id?.toString());
      if (!source) return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
    }

    const copy = {
      ...source,
      id: Date.now(),
      title: `${source.title || ''} (Copy)`,
      title_ar: source.title_ar ? `${source.title_ar} (Copy)` : source.title_ar,
    };

    if (db.hasDb) {
      // Build the insert from the RAW row: `source` went through
      // mapProductRow, which rewrites a data-URI image to the storefront
      // URL — inserting that string would give the copy a broken image.
      const [rawRows] = await db.queryStrict('SELECT * FROM products WHERE id = ?', [id]);
      const rawCopy = {
        ...(rawRows[0] || {}),
        id: copy.id,
        title: copy.title,
        title_ar: copy.title_ar,
      };
      const fields = pickProductFields(rawCopy, { forInsert: true });
      const full = { id: copy.id, ...fields };
      const columns = ['id', ...Object.keys(fields)];
      try {
        await db.queryStrict(
          `INSERT INTO products (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
          columns.map((c) => full[c])
        );
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      await logActivity(getAdminFromRequest(req)?.username, 'product.duplicate', copy.title);
      return NextResponse.json({ success: true, data: full });
    }

    db.getMockDb().products.unshift(copy);
    await logActivity(getAdminFromRequest(req)?.username, 'product.duplicate', copy.title);
    return NextResponse.json({ success: true, data: copy });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
