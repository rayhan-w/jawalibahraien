import crypto from 'crypto';
import db from '@/lib/db';

async function getSettings() {
  try {
    const [rows] = await db.query('SELECT setting_key, setting_value FROM settings');
    const obj = {};
    if (rows && rows.length > 0) {
      rows.forEach((r) => {
        obj[r.setting_key] = r.setting_value;
      });
      return obj;
    }
  } catch {
    // fall through to mock
  }
  return db.getMockDb().settings || {};
}

function isOn(v) {
  return v === true || v === 'true' || v === '1';
}

function sha256(str) {
  return crypto.createHash('sha256').update(String(str ?? '')).digest('hex');
}

export async function sendServerPurchase(order) {
  try {
    if (!order) return;
    const settings = await getSettings();
    if (!isOn(settings.tracking_server_enabled)) return;

    const items = (order.items || []).map((it) => ({
      item_id: String(it.id ?? ''),
      item_name: it.title || '',
      price: Number(it.price) || 0,
      quantity: Number(it.quantity ?? it.qty) || 1,
    }));

    const tasks = [];

    // GA4 Measurement Protocol
    if (settings.tracking_ga4_id && settings.tracking_ga4_api_secret) {
      const url = `https://www.google-analytics.com/mp/collect?measurement_id=${settings.tracking_ga4_id}&api_secret=${settings.tracking_ga4_api_secret}`;
      tasks.push(
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client_id: `jawali-${order.order_number}`,
            events: [
              {
                name: 'purchase',
                params: {
                  transaction_id: order.order_number,
                  value: Number(order.total_price) || 0,
                  currency: order.currency || 'BHD',
                  items,
                },
              },
            ],
          }),
        })
      );
    }

    // Meta Conversions API
    if (settings.tracking_pixel_id && settings.tracking_capi_token) {
      const phoneDigits = String(order.customer_phone || '').replace(/\D/g, '');
      const firstNameRaw = String(order.customer_name || '').trim().split(/\s+/)[0] || '';
      const userData = {};
      if (phoneDigits) userData.ph = [sha256(phoneDigits)];
      if (firstNameRaw) userData.fn = [sha256(firstNameRaw.toLowerCase().trim())];

      const body = {
        data: [
          {
            event_name: 'Purchase',
            event_time: Math.floor(Date.now() / 1000),
            event_id: order.order_number,
            action_source: 'website',
            user_data: userData,
            custom_data: {
              value: Number(order.total_price) || 0,
              currency: order.currency || 'BHD',
              content_type: 'product',
              contents: items.map((i) => ({ id: i.item_id, quantity: i.quantity })),
            },
          },
        ],
        ...(settings.tracking_test_event_code ? { test_event_code: settings.tracking_test_event_code } : {}),
        access_token: settings.tracking_capi_token,
      };

      tasks.push(
        fetch(`https://graph.facebook.com/v21.0/${settings.tracking_pixel_id}/events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      );
    }

    if (tasks.length > 0) {
      const results = await Promise.allSettled(tasks);
      for (const r of results) {
        if (r.status === 'rejected') {
          console.warn('serverTrack: purchase event failed:', r.reason?.message || r.reason);
        }
      }
    }
  } catch (err) {
    console.warn('serverTrack: failed:', err?.message || err);
  }
}
