import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';
import { shrinkDataUri, shrinkGallery } from '@/lib/serveImage';
import { mapBannerRow } from '@/lib/rows';

const UPDATABLE = [
  'title', 'title_ar', 'subtitle', 'subtitle_ar', 'badge', 'badge_ar',
  'image', 'link', 'button_text', 'button_text_ar', 'is_active', 'sort_order',
];

function normalizeField(key, value) {
  if (key === 'is_active') return value === true || value === 1 || value === '1' ? 1 : 0;
  if (key === 'sort_order') return Number(value) || 0;
  return value;
}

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
        const [rows] = await db.queryStrict('SELECT * FROM banners WHERE id = ?', [id]);
        existing = rows[0] || null;
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      if (!existing) {
        return NextResponse.json({ success: false, message: 'Banner not found' }, { status: 404 });
      }
      const keys = UPDATABLE.filter((k) => body[k] !== undefined);
      if (keys.length > 0) {
        try {
          await db.queryStrict(
            `UPDATE banners SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
            [...keys.map((k) => normalizeField(k, body[k])), id]
          );
        } catch (err) {
          return NextResponse.json({ success: false, message: err.message }, { status: 500 });
        }
      }
      const [rows] = await db.queryStrict('SELECT * FROM banners WHERE id = ?', [id]);
      return NextResponse.json({ success: true, data: mapBannerRow(rows[0]) });
    }

    const mock = db.getMockDb();
    const idx = mock.banners.findIndex((b) => b.id?.toString() === id?.toString());
    if (idx === -1) {
      return NextResponse.json({ success: false, message: 'Banner not found' }, { status: 404 });
    }
    const updates = { ...body };
    if (updates.is_active !== undefined) updates.is_active = normalizeField('is_active', updates.is_active);
    mock.banners[idx] = { ...mock.banners[idx], ...updates, id: mock.banners[idx].id };
    return NextResponse.json({ success: true, data: mock.banners[idx] });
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
        await db.queryStrict('DELETE FROM banners WHERE id = ?', [id]);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: 'Banner deleted successfully' });
    }
    const mock = db.getMockDb();
    mock.banners = mock.banners.filter((b) => b.id?.toString() !== id?.toString());
    return NextResponse.json({ success: true, message: 'Banner deleted successfully' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
