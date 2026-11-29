import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getMemoryLogs } from '@/lib/activity';
import db from '@/lib/db';

export async function GET(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    if (db.hasDb) {
      try {
        const [rows] = await db.queryStrict(
          'SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100'
        );
        const data = rows.map((r) => ({
          id: r.id != null ? Number(r.id) : undefined,
          actor: r.actor,
          action: r.action,
          details: r.details,
          created_at: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
        }));
        return NextResponse.json({ success: true, data });
      } catch (err) {
        console.warn('admin activity: DB read failed, using memory logs:', err.message);
      }
    }
    return NextResponse.json({ success: true, data: getMemoryLogs() });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
