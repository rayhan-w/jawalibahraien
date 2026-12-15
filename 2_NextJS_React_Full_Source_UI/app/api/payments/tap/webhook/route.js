import { NextResponse } from 'next/server';
import { tapConfigured, settleTapCharge } from '@/lib/tap';

// Tap server-to-server notification. The body is never trusted:
// we take only the charge id and re-verify it against Tap's API.
export async function POST(req) {
  try {
    if (!tapConfigured()) return NextResponse.json({ ok: true });
    const body = await req.json().catch(() => ({}));
    const chargeId = body.id || body.charge_id;
    if (chargeId) {
      await settleTapCharge(chargeId);
    }
  } catch (err) {
    console.error('tap webhook error:', err.message);
  }
  return NextResponse.json({ ok: true });
}
