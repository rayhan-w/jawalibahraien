import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { imageResponse } from '@/lib/serveImage';

// Serves a product image stored as a data: URI in products.image (uploaded
// via Admin → Products). The storefront rewrites data: images to this URL —
// see the CASE expressions in the product queries. Public asset route.
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!db.hasDb) return new NextResponse('Not found', { status: 404 });
    const [rows] = await db.query('SELECT image FROM products WHERE id = ?', [id]);
    const image = rows && rows[0] && rows[0].image;
    if (!image) return new NextResponse('Not found', { status: 404 });
    const value = String(image);
    if (!value.startsWith('data:')) {
      // Plain URL stored — send the browser straight to it. A relative
      // path (e.g. a self-referential /api/products/<id>/image string that
      // was once saved into the column by mistake) is not a usable image:
      // answer 404 instead of throwing on redirect.
      if (!/^https?:\/\//i.test(value)) return new NextResponse('Not found', { status: 404 });
      return NextResponse.redirect(value);
    }
    return imageResponse(value);
  } catch (err) {
    return new NextResponse('Error', { status: 500 });
  }
}
