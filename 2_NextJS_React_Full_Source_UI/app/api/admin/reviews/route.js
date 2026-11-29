import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getReviews, deleteReview } from '@/lib/store';

function withProductTitle(r) {
  const product = (db.getMockDb().products || []).find((p) => p.id?.toString() === r.product_id?.toString());
  return { ...r, product_title: r.product_title || product?.title || '' };
}

export async function GET() {
  return NextResponse.json({ success: true, data: getReviews().map(withProductTitle) });
}

export async function POST(req) {
  try {
    const { id, status } = await req.json();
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
    deleteReview(id);
    return NextResponse.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
