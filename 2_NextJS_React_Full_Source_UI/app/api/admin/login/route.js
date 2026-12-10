import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getAdminConfig, missingAdminEnv, safeEqual, signAdminToken } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import db from '@/lib/db';

function successResponse(username, role, name, token) {
  const response = NextResponse.json({
    success: true,
    message: 'Login successful',
    user: { username, role, name },
  });
  response.cookies.set('jawali_admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 86400 * 30,
  });
  return response;
}

export async function POST(req) {
  try {
    const missing = missingAdminEnv();
    if (missing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD and ADMIN_JWT_SECRET environment variables.',
          missing_env: missing,
        },
        { status: 503 }
      );
    }
    const { username, password } = await req.json();
    const cfg = getAdminConfig();
    const userOk = safeEqual(username ?? '', cfg.username);
    const passOk = safeEqual(password ?? '', cfg.password);
    if (userOk && passOk) {
      const token = signAdminToken(cfg.username);
      if (!token) {
        return NextResponse.json({ success: false, message: 'Admin login is not configured.' }, { status: 503 });
      }
      await logActivity(cfg.username, 'admin.login', 'Admin signed in');
      return successResponse(cfg.username, 'superadmin', 'Jawaly Bahrain Administrator', token);
    }

    // DB-backed staff/admin accounts
    if (db.hasDb && username && password) {
      try {
        const [rows] = await db.queryStrict('SELECT * FROM admins WHERE username = ?', [username]);
        const row = rows && rows[0];
        if (row && row.password_hash) {
          const match = await bcrypt.compare(String(password), row.password_hash);
          if (match) {
            const role = row.role === 'admin' || row.role === 'superadmin' ? row.role : 'staff';
            const token = signAdminToken(row.username, role, row.username);
            if (!token) {
              return NextResponse.json({ success: false, message: 'Admin login is not configured.' }, { status: 503 });
            }
            await logActivity(row.username, 'admin.login', 'Admin signed in');
            return successResponse(row.username, role, row.username, token);
          }
        }
      } catch (err) {
        console.warn('admin login: DB staff lookup failed:', err.message);
      }
    }

    return NextResponse.json({ success: false, message: 'Invalid username or password' }, { status: 401 });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
