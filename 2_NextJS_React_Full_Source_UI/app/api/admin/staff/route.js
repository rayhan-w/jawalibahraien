import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getAdminFromRequest, requireSuperadmin } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import db from '@/lib/db';

export async function GET(req) {
  const denied = requireSuperadmin(req);
  if (denied) return denied;
  try {
    if (!db.hasDb) {
      return NextResponse.json({ success: true, data: [] });
    }
    const [rows] = await db.queryStrict(
      'SELECT id, username, role, created_at FROM admins ORDER BY created_at DESC, id DESC'
    );
    const data = rows.map((r) => ({
      id: Number(r.id),
      username: r.username,
      role: r.role,
      created_at: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
    }));
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  const denied = requireSuperadmin(req);
  if (denied) return denied;
  try {
    if (!db.hasDb) {
      return NextResponse.json({ success: false, message: 'Staff accounts require a database' }, { status: 400 });
    }
    const body = await req.json();
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const role = body.role === 'admin' ? 'admin' : 'staff';
    if (!username || !password) {
      return NextResponse.json({ success: false, message: 'Username and password are required' }, { status: 400 });
    }
    if (body.role && !['admin', 'staff'].includes(body.role)) {
      return NextResponse.json({ success: false, message: 'Role must be admin or staff' }, { status: 400 });
    }
    const password_hash = await bcrypt.hash(password, 10);
    try {
      const [result] = await db.queryStrict(
        'INSERT INTO admins (username, password_hash, role) VALUES (?, ?, ?)',
        [username, password_hash, role]
      );
      const admin = getAdminFromRequest(req);
      await logActivity(admin?.username || admin?.sub, 'staff.create', `Created staff account ${username} (${role})`);
      return NextResponse.json({
        success: true,
        message: 'Staff account created',
        data: { id: Number(result.insertId), username, role },
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY' || /duplicate/i.test(err.message || '')) {
        return NextResponse.json({ success: false, message: 'Username already exists' }, { status: 409 });
      }
      throw err;
    }
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const denied = requireSuperadmin(req);
  if (denied) return denied;
  try {
    if (!db.hasDb) {
      return NextResponse.json({ success: false, message: 'Staff accounts require a database' }, { status: 400 });
    }
    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id');
    if (!id) {
      try {
        const body = await req.json();
        id = body?.id;
      } catch {}
    }
    if (!id) {
      return NextResponse.json({ success: false, message: 'Staff id is required' }, { status: 400 });
    }
    const [result] = await db.queryStrict('DELETE FROM admins WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return NextResponse.json({ success: false, message: 'Staff account not found' }, { status: 404 });
    }
    const admin = getAdminFromRequest(req);
    await logActivity(admin?.username || admin?.sub, 'staff.delete', `Deleted staff account id ${id}`);
    return NextResponse.json({ success: true, message: 'Staff account deleted' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
