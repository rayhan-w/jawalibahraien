import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import db from '@/lib/db';
import { signCustomerToken, CUSTOMER_COOKIE, customerCookieOptions, publicCustomer } from '@/lib/customerAuth';

// POST /api/auth/register — create a customer account (name, phone, password).
export async function POST(req) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const password = String(body.password || '');
    if (!name || !phone || password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Name, phone and a password of at least 6 characters are required.' },
        { status: 400 }
      );
    }
    if (!db.hasDb) {
      return NextResponse.json({ success: false, message: 'Accounts are unavailable right now.' }, { status: 503 });
    }
    const [existing] = await db.query('SELECT id FROM customers WHERE phone = ?', [phone]);
    if (existing && existing.length > 0) {
      return NextResponse.json(
        { success: false, message: 'An account with this phone number already exists. Please log in.' },
        { status: 409 }
      );
    }
    const id = Date.now();
    const password_hash = await bcrypt.hash(password, 10);
    await db.queryStrict(
      'INSERT INTO customers (id, name, phone, email, password_hash, address, area) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, name, phone, email || null, password_hash, body.address || null, body.area || null]
    );
    const customer = { id, name, phone, email, address: body.address || '', area: body.area || '' };
    const token = signCustomerToken(customer);
    const res = NextResponse.json({ success: true, data: publicCustomer(customer) });
    if (token) res.cookies.set(CUSTOMER_COOKIE, token, customerCookieOptions());
    return res;
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
