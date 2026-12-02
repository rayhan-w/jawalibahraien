import { NextResponse } from 'next/server';
import { CUSTOMER_COOKIE } from '@/lib/customerAuth';

// POST /api/auth/logout — clear the customer session cookie.
export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(CUSTOMER_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}
