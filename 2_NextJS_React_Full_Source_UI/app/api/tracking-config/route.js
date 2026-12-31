import { NextResponse } from 'next/server';
import db from '@/lib/db';

export const revalidate = 300;

function toBool(value, defaultValue = true) {
  if (value === undefined || value === null || value === '') return defaultValue;
  if (value === true || value === 'true' || value === '1' || value === 1) return true;
  if (value === false || value === 'false' || value === '0' || value === 0) return false;
  return defaultValue;
}

export async function GET() {
  let settingsObj = {};
  try {
    const [rows] = await db.query('SELECT setting_key, setting_value FROM settings');
    if (rows && rows.length > 0) {
      rows.forEach((r) => {
        settingsObj[r.setting_key] = r.setting_value;
      });
    } else {
      settingsObj = db.getMockDb().settings || {};
    }
  } catch (err) {
    settingsObj = db.getMockDb().settings || {};
  }

  // Public endpoint: expose ONLY non-secret browser tracking config.
  return NextResponse.json({
    success: true,
    data: {
      gtm_id: settingsObj.tracking_gtm_id ? String(settingsObj.tracking_gtm_id).trim() : '',
      ga4_id: settingsObj.tracking_ga4_id ? String(settingsObj.tracking_ga4_id).trim() : '',
      pixel_id: settingsObj.tracking_pixel_id ? String(settingsObj.tracking_pixel_id).trim() : '',
      browser_events_enabled: toBool(settingsObj.tracking_browser_enabled, true),
    },
  }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=900' } });
}
