import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import db from '@/lib/db';
import { signCustomerToken, CUSTOMER_COOKIE, customerCookieOptions, publicCustomer } from '@/lib/customerAuth';

// POST /api/auth/login — phone (or email) + password.
export async function POST(req) {
  try {
    const body = await req.json();
    const identifier = String(body.identifier || body.phone || body.email || '').trim();
    const password = String(body.password || '');
    if (!identifier || !password) {
      return NextResponse.json({ success: false, message: 'Phone and password are required.' }, { status: 400 });
    }
    if (!db.hasDb) {
      return NextResponse.json({ success: false, message: 'Accounts are unavailable right now.' }, { status: 503 });
    }
    const [rows] = await db.query('SELECT * FROM customers WHERE phone = ? OR email = ? LIMIT 1', [identifier, identifier]);
    const customer = rows && rows[0];
    if (!customer || !(await bcrypt.compare(password, customer.password_hash))) {
      return NextResponse.json({ success: false, message: 'Wrong phone or password.' }, { status: 401 });
    }
    const token = signCustomerToken(customer);
    const res = NextResponse.json({ success: true, data: publicCustomer(customer) });
    if (token) res.cookies.set(CUSTOMER_COOKIE, token, customerCookieOptions());
    return res;
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
