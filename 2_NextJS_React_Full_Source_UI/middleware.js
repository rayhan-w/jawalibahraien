import { NextResponse } from 'next/server';

// Edge middleware protecting admin pages and admin API routes.
// Verifies the HS256 JWT manually with WebCrypto (jsonwebtoken is
// Node-only and must not be imported here).

function base64UrlToBytes(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function base64UrlDecodeJson(str) {
  const bytes = base64UrlToBytes(str);
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function verifyJwt(token, secret) {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, signatureB64] = parts;
  try {
    const header = base64UrlDecodeJson(headerB64);
    if (header.alg !== 'HS256') return null;
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(signatureB64),
      new TextEncoder().encode(`${headerB64}.${payloadB64}`)
    );
    if (!ok) return null;
    const payload = base64UrlDecodeJson(payloadB64);
    if (payload.exp && Date.now() >= payload.exp * 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith('/api/');

  // Public exceptions
  if (pathname === '/admin/login' || pathname === '/api/admin/login' || pathname === '/api/admin/logout') {
    return NextResponse.next();
  }

  const secret = process.env.ADMIN_JWT_SECRET || '';
  const token = req.cookies.get('jawali_admin_token')?.value || '';
  const payload = secret ? await verifyJwt(token, secret) : null;

  if (payload) return NextResponse.next();

  if (isApi) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized. Admin login required.' },
      { status: 401 }
    );
  }
  const loginUrl = new URL('/admin/login', req.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
