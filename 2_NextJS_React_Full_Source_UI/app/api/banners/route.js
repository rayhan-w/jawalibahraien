import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import db from '@/lib/db';
import { shrinkDataUri, shrinkGallery } from '@/lib/serveImage';
import { mapBannerRow } from '@/lib/rows';

export const revalidate = 300;

export async function GET() {
  try {
    if (db.hasDb) {
      try {
        const [rows] = await db.queryStrict('SELECT * FROM banners ORDER BY sort_order ASC, id ASC');
        return NextResponse.json({ success: true, data: rows.map(mapBannerRow) }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } });
      } catch (err) {
        console.warn('banners: DB read failed, using in-memory data:', err.message);
      }
    }
    const mock = db.getMockDb();
    return NextResponse.json({ success: true, data: mock.banners });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    body.image = await shrinkDataUri(body.image);
    const mock = db.getMockDb();
    const newBanner = {
      id: Date.now(),
      title: body.title,
      title_ar: body.title_ar || body.title,
      subtitle: body.subtitle,
      subtitle_ar: body.subtitle_ar || body.subtitle,
      badge: body.badge || 'Promo',
      badge_ar: body.badge_ar || 'عرض خاص',
      image: body.image || '/logo.PNG',
      link: body.link || '/products',
      button_text: body.button_text || 'Shop Now',
      button_text_ar: body.button_text_ar || 'تسوق الآن',
      is_active: 1,
      sort_order: 1,
    };

    if (db.hasDb) {
      try {
        await db.queryStrict(
          `INSERT INTO banners (id, title, title_ar, subtitle, subtitle_ar, badge, badge_ar, image, link, button_text, button_text_ar, is_active, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            newBanner.id, newBanner.title, newBanner.title_ar, newBanner.subtitle,
            newBanner.subtitle_ar, newBanner.badge, newBanner.badge_ar, newBanner.image,
            newBanner.link, newBanner.button_text, newBanner.button_text_ar,
            newBanner.is_active, newBanner.sort_order,
          ]
        );
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, data: newBanner });
    }

    mock.banners.push(newBanner);
    return NextResponse.json({ success: true, data: newBanner });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
