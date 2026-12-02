import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

// Customer (shopper) auth — separate from admin auth. Shoppers register with
// name + phone + password; the JWT lives in an httpOnly cookie for 30 days,
// so once someone logs in their data stays saved on that device (the system
// good websites have). Guest checkout keeps working without an account.

export const CUSTOMER_COOKIE = 'jawali_customer';

function secret() {
  // Reuse the admin JWT secret with a distinct suffix so customer tokens can
  // never be confused with admin tokens. No new env var required.
  const base = process.env.ADMIN_JWT_SECRET || '';
  return base ? base + '::customer' : '';
}

export function signCustomerToken(customer) {
  const s = secret();
  if (!s) return null;
  return jwt.sign(
    { sub: String(customer.id), name: customer.name, phone: customer.phone, kind: 'customer' },
    s,
    { expiresIn: '30d' }
  );
}

export function verifyCustomerToken(token) {
  const s = secret();
  if (!s || !token) return null;
  try {
    const decoded = jwt.verify(token, s);
    if (decoded.kind !== 'customer') return null;
    return decoded;
  } catch {
    return null;
  }
}

// For route handlers (reads the request cookie header directly).
export function customerFromRequest(req) {
  try {
    const header = req.headers.get('cookie') || '';
    const match = header.split(';').map((c) => c.trim()).find((c) => c.startsWith(CUSTOMER_COOKIE + '='));
    if (!match) return null;
    return verifyCustomerToken(decodeURIComponent(match.slice(CUSTOMER_COOKIE.length + 1)));
  } catch {
    return null;
  }
}

// For server components / route handlers using next/headers.
export async function customerFromCookies() {
  try {
    const store = await cookies();
    const token = store.get(CUSTOMER_COOKIE)?.value;
    return verifyCustomerToken(token);
  } catch {
    return null;
  }
}

export function customerCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  };
}

export function publicCustomer(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email || '',
    address: row.address || '',
    area: row.area || '',
    created_at: row.created_at,
  };
}
