import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getReviews, deleteReview } from '@/lib/store';
import { mapReviewRow } from '@/lib/rows';

function withProductTitle(r, products) {
  const product = (products || []).find((p) => p.id?.toString() === r.product_id?.toString());
  return { ...r, product_title: r.product_title || product?.title || '' };
}

export async function GET() {
  if (db.hasDb) {
    try {
      const [rows] = await db.queryStrict('SELECT * FROM reviews ORDER BY created_at DESC');
      let products = db.getMockDb().products || [];
      try {
        const [prods] = await db.queryStrict('SELECT id, title FROM products');
        if (prods.length > 0) products = prods;
      } catch {
        // keep mock product titles as fallback
      }
      return NextResponse.json({
        success: true,
        data: rows.map((r) => withProductTitle(mapReviewRow(r), products)),
      });
    } catch (err) {
      console.warn('admin reviews: DB read failed, using in-memory data:', err.message);
    }
  }
  const products = db.getMockDb().products || [];
  return NextResponse.json({ success: true, data: getReviews().map((r) => withProductTitle(r, products)) });
}

export async function POST(req) {
  try {
    const { id, status } = await req.json();

    if (db.hasDb) {
      try {
        const [result] = await db.queryStrict('UPDATE reviews SET status = ? WHERE id = ?', [status, id]);
        if (result.affectedRows > 0) {
          return NextResponse.json({ success: true, message: `Review status changed to ${status}` });
        }
        return NextResponse.json({ success: false, message: 'Review not found' }, { status: 404 });
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
    }

    const item = getReviews().find((r) => r.id?.toString() === id?.toString());
    if (item) {
      item.status = status;
      return NextResponse.json({ success: true, message: `Review status changed to ${status}` });
    }
    return NextResponse.json({ success: false, message: 'Review not found' }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || '0';

    if (db.hasDb) {
      try {
        await db.queryStrict('DELETE FROM reviews WHERE id = ?', [id]);
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: 'Review deleted' });
    }

    deleteReview(id);
    return NextResponse.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
