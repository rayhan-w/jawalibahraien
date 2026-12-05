import { NextResponse } from 'next/server';
import db from '@/lib/db';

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
    const match = /^data:([^;]+);base64,(.+)$/s.exec(value);
    if (!match) return new NextResponse('Bad image', { status: 400 });
    const buffer = Buffer.from(match[2], 'base64');
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': match[1],
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
      },
    });
  } catch (err) {
    return new NextResponse('Error', { status: 500 });
  }
}
