import { NextResponse } from 'next/server';
import db from '@/lib/db';

// Serves a brand logo stored as a data: URI in brands.logo (same pattern as
// banner images). Public — logos are storefront assets.
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!db.hasDb) return new NextResponse('Not found', { status: 404 });
    const [rows] = await db.query('SELECT logo FROM brands WHERE id = ?', [id]);
    const logo = rows && rows[0] && rows[0].logo;
    if (!logo || !String(logo).startsWith('data:')) {
      return new NextResponse('Not found', { status: 404 });
    }
    const match = /^data:([^;]+);base64,(.+)$/s.exec(String(logo));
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
