import { NextResponse } from 'next/server';

const CACHE = 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400';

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

// Shrink a data-URI image BEFORE it is stored (admin upload paths).
// Storing the <=1000px WebP instead of the raw 2-3 MB phone photo keeps
// the database ~20x smaller and every later read fast. Returns the
// original value untouched on any failure or for non-data-URI values.
export async function shrinkDataUri(value, maxWidth = 1000) {
  if (typeof value !== 'string' || !value.startsWith('data:')) return value;
  const match = /^data:([^;]+);base64,(.+)$/s.exec(value);
  if (!match) return value;
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length <= 300000) return value;
  try {
    const sharp = (await import('sharp')).default;
    const out = await sharp(buffer)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    if (out && out.length < buffer.length) {
      return 'data:image/webp;base64,' + out.toString('base64');
    }
  } catch {}
  return value;
}

// Gallery values arrive as an array or a JSON string of image strings.
export async function shrinkGallery(value) {
  let arr = null;
  if (Array.isArray(value)) arr = value;
  else if (typeof value === 'string' && value.trim().startsWith('[')) {
    try { arr = JSON.parse(value); } catch {}
  }
  if (!Array.isArray(arr)) return value;
  const out = [];
  for (const item of arr) out.push(await shrinkDataUri(item));
  return typeof value === 'string' ? JSON.stringify(out) : out;
}
