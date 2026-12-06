import { NextResponse } from 'next/server';

const CACHE = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400';

// Serve an image stored as a data: URI. Large uploads (the client sends
// 2-3 MB phone PNGs) are downscaled to <=1000px WebP on the fly: raw
// multi-MB photos made the homepage weigh tens of MB and phones showed
// blank sections while struggling to decode them (client report
// 2026-12-06). URLs are content-versioned (?v=), so the long CDN cache
// stays safe. Any failure falls back to the original bytes.
export async function imageResponse(value) {
  const match = /^data:([^;]+);base64,(.+)$/s.exec(String(value));
  if (!match) return new NextResponse('Bad image', { status: 400 });
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 300000) {
    try {
      const sharp = (await import('sharp')).default;
      const out = await sharp(buffer)
        .rotate()
        .resize({ width: 1000, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
      if (out && out.length < buffer.length) {
        return new NextResponse(out, {
          headers: { 'Content-Type': 'image/webp', 'Cache-Control': CACHE },
        });
      }
    } catch {}
  }
  return new NextResponse(buffer, {
    headers: { 'Content-Type': match[1], 'Cache-Control': CACHE },
  });
}
