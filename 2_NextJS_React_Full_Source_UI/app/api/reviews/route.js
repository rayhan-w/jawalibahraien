import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getReviews, addReview } from '@/lib/store';
import { mapReviewRow } from '@/lib/rows';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    if (db.hasDb) {
      try {
        let sql = "SELECT * FROM reviews WHERE status = 'approved'";
        const params = [];
        if (productId) {
          sql += ' AND product_id = ?';
          params.push(productId);
        }
        sql += ' ORDER BY created_at DESC';
        const [rows] = await db.queryStrict(sql, params);
        const reviews = rows.map(mapReviewRow);
        const totalReviews = reviews.length;
        const averageRating = totalReviews ? reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalReviews : 0;
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        reviews.forEach((r) => { const k = Math.round(Number(r.rating || 0)); if (distribution[k] !== undefined) distribution[k]++; });
        const percentage = {};
        Object.keys(distribution).forEach((k) => { percentage[k] = totalReviews ? Math.round((distribution[k] / totalReviews) * 100) : 0; });
        return NextResponse.json({ success: true, data: reviews, reviews, totalReviews, averageRating, distribution, percentage }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } });
      } catch (err) {
        console.warn('reviews: DB read failed, using in-memory data:', err.message);
      }
    }

    let approved = getReviews().filter((r) => r.status === 'approved');
    if (productId) {
      approved = approved.filter((r) => r.product_id?.toString() === productId?.toString());
    }
    return NextResponse.json({ success: true, data: approved }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } });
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

    if (db.hasDb) {
      try {
        const [result] = await db.queryStrict(
          `INSERT INTO reviews (product_id, customer_name, customer_phone, rating, comment, comment_ar, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [newRev.product_id, newRev.customer_name, newRev.customer_phone, newRev.rating, newRev.comment, newRev.comment_ar, newRev.status]
        );
        newRev.id = result.insertId;
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({
        success: true,
        message: 'Review submitted and pending moderation by admin',
        data: newRev,
      });
    }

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
