import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { imageResponse } from '@/lib/serveImage';

// Serves a category image stored as a data: URI in categories.image
// (uploaded via Admin → Categories). The homepage rewrites data:
// images to this URL. Public asset route, mirrors the products one.
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!db.hasDb) return new NextResponse('Not found', { status: 404 });
    const [rows] = await db.query('SELECT image FROM categories WHERE id = ?', [id]);
    const image = rows && rows[0] && rows[0].image;
    if (!image) return new NextResponse('Not found', { status: 404 });
    const value = String(image);
    if (!value.startsWith('data:')) {
      if (!/^https?:\/\//i.test(value)) return new NextResponse('Not found', { status: 404 });
      return NextResponse.redirect(value);
    }
    return imageResponse(value);
  } catch (err) {
    return new NextResponse('Error', { status: 500 });
  }
}
