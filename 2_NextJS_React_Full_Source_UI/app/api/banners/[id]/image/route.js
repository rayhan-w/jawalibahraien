import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { imageResponse } from '@/lib/serveImage';

// Serves a banner image stored as a data: URI in banners.image (uploaded via
// Admin → Banners). The homepage query rewrites data: banner images to this
// URL — see the CASE expression in app/page.js. Public asset route.
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!db.hasDb) return new NextResponse('Not found', { status: 404 });
    const [rows] = await db.query('SELECT image FROM banners WHERE id = ?', [id]);
    const image = rows && rows[0] && rows[0].image;
    if (!image) return new NextResponse('Not found', { status: 404 });
    const value = String(image);
    if (!value.startsWith('data:')) {
      return NextResponse.redirect(value);
    }
    return imageResponse(value);
  } catch (err) {
    return new NextResponse('Error', { status: 500 });
  }
}
