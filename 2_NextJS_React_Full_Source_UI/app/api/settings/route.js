import { NextResponse } from 'next/server';
import { getAdminFromRequest, requireAdmin, requireSuperadmin } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import db from '@/lib/db';

export const revalidate = 300;

export async function GET() {
  try {
    const [rows] = await db.query('SELECT setting_key, setting_value FROM settings');
    const settingsObj = {};
    if (rows && rows.length > 0) {
      rows.forEach((r) => {
        settingsObj[r.setting_key] = r.setting_value;
      });
    } else {
      const mock = db.getMockDb().settings;
      Object.assign(settingsObj, mock);
    }
    return NextResponse.json({ success: true, data: settingsObj }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } });
  } catch (err) {
    return NextResponse.json({ success: true, data: db.getMockDb().settings });
  }
}

export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const denied2 = requireSuperadmin(req);
  if (denied2) return denied2;
  try {
    const body = await req.json();

    if (db.hasDb) {
      // Persist every key to the settings table; a failed write is reported
      // honestly instead of silently landing in volatile memory.
      try {
        for (const [key, val] of Object.entries(body)) {
          const value = val === null || val === undefined
            ? ''
            : typeof val === 'object'
              ? JSON.stringify(val)
              : String(val);
          await db.queryStrict(
            `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
            [key, value]
          );
        }
        const [rows] = await db.queryStrict('SELECT setting_key, setting_value FROM settings');
        const settingsObj = {};
        rows.forEach((r) => {
          settingsObj[r.setting_key] = r.setting_value;
        });
        const admin = getAdminFromRequest(req);
        await logActivity(admin?.username, 'settings.update', 'Store settings updated');
        return NextResponse.json({ success: true, message: 'Settings saved successfully', data: settingsObj });
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
    }

    const mock = db.getMockDb().settings;
    for (const [key, val] of Object.entries(body)) {
      mock[key] = val;
    }
    const admin = getAdminFromRequest(req);
    await logActivity(admin?.username, 'settings.update', 'Store settings updated');
    return NextResponse.json({ success: true, message: 'Settings saved successfully', data: mock });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
