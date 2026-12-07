import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';
import { shrinkDataUri, shrinkGallery } from '@/lib/serveImage';
import { ensureBilingual } from '@/lib/translateServer';
import { mapCategoryRow } from '@/lib/rows';

const UPDATABLE = ['name', 'name_ar', 'slug', 'icon', 'sort_order', 'image'];

export async function PUT(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    const body = await req.json();
    body.image = await shrinkDataUri(body.image);

    if (db.hasDb) {
      let existing = null;
      try {
        const [rows] = await db.queryStrict('SELECT * FROM categories WHERE id = ?', [id]);
        existing = rows[0] || null;
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      if (!existing) {
        return NextResponse.json({ success: false, message: 'Category not found' }, { status: 404 });
      }
      // Guard (the 2026-12-04 lesson from products): read paths rewrite a
      // stored data-URI image to /api/categories/<id>/image?v=... — if the
      // admin form sends that URL back on save, writing it would DESTROY
      // the stored image bytes. Drop it and keep the existing column.
      if (typeof body.image === 'string' && body.image.startsWith('/api/categories/')) {
        delete body.image;
      }
      // Bilingual guarantee for the category name (merged-row rule).
      {
        const merged = { ...existing, ...body };
        await ensureBilingual(merged, [['name', 'name_ar']]);
        if (merged.name_ar && String(merged.name_ar).trim() && String(merged.name_ar) !== String(existing.name_ar ?? '')) {
          body.name_ar = merged.name_ar;
        }
        if (merged.name && String(merged.name).trim() && String(merged.name) !== String(existing.name ?? '')) {
          body.name = merged.name;
        }
      }
      const keys = UPDATABLE.filter((k) => body[k] !== undefined);
      if (keys.length > 0) {
        try {
          await db.queryStrict(
            `UPDATE categories SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
            [...keys.map((k) => body[k]), id]
          );
        } catch (err) {
          return NextResponse.json({ success: false, message: err.message }, { status: 500 });
        }
      }
      const [rows] = await db.queryStrict('SELECT * FROM categories WHERE id = ?', [id]);
      return NextResponse.json({ success: true, data: mapCategoryRow(rows[0]) });
    }

    const mock = db.getMockDb();
    const idx = mock.categories.findIndex((c) => c.id?.toString() === id?.toString());
    if (idx === -1) {
      return NextResponse.json({ success: false, message: 'Category not found' }, { status: 404 });
    }
    mock.categories[idx] = { ...mock.categories[idx], ...body, id: mock.categories[idx].id };
    return NextResponse.json({ success: true, data: mock.categories[idx] });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    if (db.hasDb) {
      try {
        await db.queryStrict('DELETE FROM categories WHERE id = ?', [id]);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: 'Category deleted successfully' });
    }
    const mock = db.getMockDb();
    mock.categories = mock.categories.filter((c) => c.id?.toString() !== id?.toString());
    return NextResponse.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
