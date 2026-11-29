import { NextResponse } from 'next/server';
import { getReviews, addReview } from '@/lib/store';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    let approved = getReviews().filter((r) => r.status === 'approved');
    if (productId) {
      approved = approved.filter((r) => r.product_id?.toString() === productId?.toString());
    }
    return NextResponse.json({ success: true, data: approved });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const newRev = {
      id: Date.now(),
      product_id: body.product_id || 1,
      customer_name: body.customer_name || 'Verified Customer',
      customer_phone: body.customer_phone || '',
      rating: body.rating || 5,
      comment: body.review_text || body.comment || '',
      comment_ar: body.comment_ar || '',
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    addReview(newRev);
    return NextResponse.json({
      success: true,
      message: 'Review submitted and pending moderation by admin',
      data: newRev,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
