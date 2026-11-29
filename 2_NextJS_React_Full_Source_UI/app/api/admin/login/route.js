import { NextResponse } from 'next/server';
import { getAdminConfig, missingAdminEnv, safeEqual, signAdminToken } from '@/lib/auth';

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
    if (!userOk || !passOk) {
      return NextResponse.json({ success: false, message: 'Invalid username or password' }, { status: 401 });
    }
    const token = signAdminToken(cfg.username);
    if (!token) {
      return NextResponse.json({ success: false, message: 'Admin login is not configured.' }, { status: 503 });
    }
    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: { username: cfg.username, role: 'superadmin', name: 'Jawali Telecom Administrator' },
    });
    response.cookies.set('jawali_admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 86400 * 7,
    });
    return response;
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
