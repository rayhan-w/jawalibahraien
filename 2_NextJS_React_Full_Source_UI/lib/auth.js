import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

// Node-runtime admin auth. Credentials and the JWT secret come ONLY from
// environment variables — there are no hardcoded passwords or static tokens.

export function getAdminConfig() {
  return {
    username: process.env.ADMIN_USERNAME || '',
    password: process.env.ADMIN_PASSWORD || '',
    secret: process.env.ADMIN_JWT_SECRET || '',
  };
}

export function missingAdminEnv() {
  const cfg = getAdminConfig();
  const missing = [];
  if (!cfg.username) missing.push('ADMIN_USERNAME');
  if (!cfg.password) missing.push('ADMIN_PASSWORD');
  if (!cfg.secret) missing.push('ADMIN_JWT_SECRET');
  return missing;
}

export function safeEqual(a, b) {
  const ba = Buffer.from(String(a ?? ''), 'utf8');
  const bb = Buffer.from(String(b ?? ''), 'utf8');
  // timingSafeEqual requires equal lengths; compare against a padded copy
  // and still check length so the result stays correct.
  if (ba.length !== bb.length) {
    crypto.timingSafeEqual(ba, ba);
    return false;
  }
  return crypto.timingSafeEqual(ba, bb);
}

export function signAdminToken(username, role = 'superadmin', name) {
  const { secret } = getAdminConfig();
  if (!secret) return null;
  return jwt.sign(
    {
      sub: username,
      username,
      role: role || 'superadmin',
      name: name || (role && role !== 'superadmin' ? username : 'Jawaly Telecom Administrator'),
    },
    secret,
    { algorithm: 'HS256', expiresIn: '30d' }
  );
}

export function verifyAdminToken(token) {
  const { secret } = getAdminConfig();
  if (!secret || !token) return null;
  try {
    return jwt.verify(token, secret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

export function getAdminFromRequest(req) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const token = parseCookies(cookieHeader)['jawali_admin_token'];
    if (!token) return null;
    return verifyAdminToken(token);
  } catch {
    return null;
  }
}

// Returns null when the request is authenticated; otherwise a NextResponse
// the route handler should return directly.
export function requireAdmin(req) {
  const missing = missingAdminEnv();
  if (missing.length > 0) {
    return NextResponse.json(
      {
        success: false,
        message: `Admin authentication is not configured. Missing environment variables: ${missing.join(', ')}`,
        missing_env: missing,
      },
      { status: 503 }
    );
  }
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized. Admin login required.' },
      { status: 401 }
    );
  }
  return null;
}

// Returns null when the request is authenticated as superadmin; otherwise a
// NextResponse the route handler should return directly (401 when
// unauthenticated, via requireAdmin; 403 when authenticated with another role).
export function requireSuperadmin(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const admin = getAdminFromRequest(req);
  if (!admin || admin.role !== 'superadmin') {
    return NextResponse.json(
      { success: false, message: 'Forbidden. Superadmin access required.' },
      { status: 403 }
    );
  }
  return null;
}
