// Tap Payments (Bahrain) server-side client.
// The secret key lives ONLY in the TAP_SECRET_KEY server env var
// (sk_test_... for test mode, sk_live_... for live). It must never
// reach the browser, git, or chat.
import db, { hasDb } from '@/lib/db';

const TAP_BASE = 'https://api.tap.company/v2';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jawalybh.net';

export function tapConfigured() {
  return Boolean(process.env.TAP_SECRET_KEY);
}

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.TAP_SECRET_KEY}`,
    'Content-Type': 'application/json',
  };
}

// BHD has 3 decimals (1 BHD = 1000 fils). Never multiply by 100.
export const toBhd = (amount) => Math.round((Number(amount) || 0) * 1000) / 1000;

export async function createTapCharge(order) {
  const phoneDigits = String(order.customer_phone || '').replace(/\D/g, '');
  const phoneNumber = phoneDigits.startsWith('973') ? phoneDigits.slice(3) : phoneDigits;
  const nameParts = String(order.customer_name || 'Customer').trim().split(/\s+/);

  const res = await fetch(`${TAP_BASE}/charges`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      amount: toBhd(order.total_price),
      currency: 'BHD',
      threeDSecure: true,
      save_card: false,
      description: `Jawaly Bahrain order ${order.order_number}`,
      reference: { transaction: `txn_${order.order_number}`, order: order.order_number },
      receipt: { email: false, sms: false },
      customer: {
        first_name: nameParts[0] || 'Customer',
        last_name: nameParts.slice(1).join(' ') || '',
        email: order.customer_email || 'Jawaly.wll@gmail.com',
        phone: { country_code: '973', number: phoneNumber },
      },
      source: { id: 'src_card' },
      redirect: { url: `${SITE_URL}/api/payments/tap/callback` },
      post: { url: `${SITE_URL}/api/payments/tap/webhook` },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    throw new Error(`Tap createCharge failed (${res.status}): ${JSON.stringify(data).slice(0, 300)}`);
  }
  return data; // { id: 'chg_...', status: 'INITIATED', transaction: { url } }
}

export async function retrieveTapCharge(chargeId) {
  const res = await fetch(`${TAP_BASE}/charges/${encodeURIComponent(chargeId)}`, {
    headers: authHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Tap retrieveCharge failed (${res.status})`);
  }
  return data; // { id, status: 'CAPTURED' | 'FAILED' | ..., reference: { order } }
}

// Verify a charge with Tap (never trust the callback/webhook body) and
// reflect the result on the order. Returns { orderNumber, paid }.
export async function settleTapCharge(chargeId) {
  const charge = await retrieveTapCharge(chargeId);
  const orderNumber = charge.reference?.order || null;
  const paid = charge.status === 'CAPTURED';

  if (hasDb && orderNumber) {
    if (paid) {
      await db.queryStrict(
        `UPDATE orders SET payment_status = 'paid', trx_id = ? WHERE order_number = ?`,
        [charge.id, orderNumber]
      );
    } else if (['FAILED', 'DECLINED', 'CANCELLED', 'VOID', 'TIMEDOUT', 'ABANDONED'].includes(charge.status)) {
      await db.queryStrict(
        `UPDATE orders SET payment_status = 'failed', trx_id = ? WHERE order_number = ? AND payment_status <> 'paid'`,
        [charge.id, orderNumber]
      );
    }
  }
  return { orderNumber, paid, status: charge.status };
}
