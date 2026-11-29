import { NextResponse } from 'next/server';
import { getAdminFromRequest } from '@/lib/auth';

export async function GET(req) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json(
      { success: false, authenticated: false, message: 'Not authenticated' },
      { status: 401 }
    );
  }
  return NextResponse.json({
    success: true,
    authenticated: true,
    user: {
      username: admin.username || admin.sub,
      name: admin.name || 'Jawali Telecom Super Admin',
      role: admin.role || 'superadmin',
    },
  });
}
