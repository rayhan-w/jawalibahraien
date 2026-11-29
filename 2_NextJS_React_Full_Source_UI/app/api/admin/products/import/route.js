import { NextResponse } from 'next/server';
import { requireAdmin, getAdminFromRequest } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import db from '@/lib/db';
import { mapProductRow, pickProductFields } from '@/lib/rows';
import { parseCsv } from '@/lib/csv';

const RECOGNISED = ['id', 'title', 'title_ar', 'brand', 'sku', 'price', 'old_price', 'cost_price', 'stock', 'category_id', 'badge', 'is_active'];

export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    let rows = [];
    if (typeof body.csv === 'string') rows = parseCsv(body.csv);
    else if (Array.isArray(body.rows)) rows = body.rows;
    else return NextResponse.json({ success: false, message: 'Send { csv } text or { rows } array.' }, { status: 400 });

    let inserted = 0, updated = 0, skipped = 0;
    const errors = [];
    const mock = db.getMockDb();

    // Preload existing ids
    let existingIds = new Set();
    if (db.hasDb) {
      try {
        const [dbRows] = await db.queryStrict('SELECT id FROM products');
        existingIds = new Set(dbRows.map((r) => String(r.id)));
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
    } else {
      existingIds = new Set(mock.products.map((p) => String(p.id)));
    }

    for (let i = 0; i < rows.length; i++) {
      const raw = rows[i] || {};
      const row = {};
      for (const k of RECOGNISED) if (raw[k] !== undefined) row[k] = raw[k];
      const title = row.title !== undefined ? String(row.title).trim() : '';
      const priceRaw = row.price;
      const price = priceRaw === '' || priceRaw === undefined || priceRaw === null ? NaN : Number(priceRaw);
      if (!title) { skipped++; if (errors.length < 10) errors.push(`Row ${i + 2}: missing title`); continue; }
      if (Number.isNaN(price)) { skipped++; if (errors.length < 10) errors.push(`Row ${i + 2}: missing/invalid price`); continue; }
      row.title = title; row.price = price;
      // Normalise is_active from csv strings
      if (row.is_active !== undefined && typeof row.is_active === 'string') {
        row.is_active = ['1', 'true', 'yes'].includes(row.is_active.trim().toLowerCase()) ? 1 : 0;
      }
      const hasId = row.id !== undefined && row.id !== '' && row.id !== null;
      const id = hasId ? Number(row.id) : Date.now() + i;
      const exists = hasId && existingIds.has(String(id));

      if (db.hasDb) {
        try {
          if (exists) {
            const fields = pickProductFields(row);
            const keys = Object.keys(fields).filter((k) => k !== 'id');
            if (keys.length) {
              await db.queryStrict(`UPDATE products SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => fields[k]), id]);
            }
            updated++;
          } else {
            const fields = pickProductFields({ ...row, id }, { forInsert: true });
            const full = { id, ...fields };
            const columns = ['id', ...Object.keys(fields)];
            await db.queryStrict(`INSERT INTO products (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`, columns.map((c) => full[c]));
            existingIds.add(String(id));
            inserted++;
          }
        } catch (err) {
          return NextResponse.json({ success: false, message: err.message, inserted, updated, skipped, errors }, { status: 500 });
        }
      } else {
        if (exists) {
          const idx = mock.products.findIndex((p) => String(p.id) === String(id));
          const fields = pickProductFields(row);
          mock.products[idx] = { ...mock.products[idx], ...fields };
          updated++;
        } else {
          const fields = pickProductFields({ ...row, id }, { forInsert: true });
          mock.products.unshift({ id, ...fields });
          existingIds.add(String(id));
          inserted++;
        }
      }
    }

    await logActivity(getAdminFromRequest(req)?.username, 'product.import', `inserted=${inserted} updated=${updated} skipped=${skipped}`);
    return NextResponse.json({ success: true, inserted, updated, skipped, errors });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
