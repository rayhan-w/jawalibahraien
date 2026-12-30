import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(req, { params }) {
  try {
    const { id } = await params;
    if (db.hasDb) {
      await db.queryStrict('UPDATE products SET views = COALESCE(views, 0) + 1 WHERE id = ?', [id]);
      const [rows] = await db.queryStrict('SELECT COALESCE(views, 0) AS views FROM products WHERE id = ?', [id]);
      return NextResponse.json({ success: true, views: Number(rows[0]?.views || 0) });
    }
    const mock = db.getMockDb();
    const product = mock.products.find((p) => p.id?.toString() === id?.toString());
    if (product) {
      product.views = (product.views || 0) + 1;
      return NextResponse.json({ success: true, views: product.views });
    }
    return NextResponse.json({ success: true, views: 0 });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
