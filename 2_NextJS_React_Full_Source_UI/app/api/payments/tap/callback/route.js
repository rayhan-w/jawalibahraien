import { NextResponse } from 'next/server';
import { tapConfigured, settleTapCharge, SITE_URL } from '@/lib/tap';

// Tap redirects the customer here after the hosted payment page,
// with ?tap_id=chg_... We re-verify the charge server-side, update
// the order, then send the customer back to checkout with the result.
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const tapId = searchParams.get('tap_id');

  if (!tapId || !tapConfigured()) {
    return NextResponse.redirect(`${SITE_URL}/checkout?payment=failed`);
  }

  try {
    const { orderNumber, paid } = await settleTapCharge(tapId);
    const params = new URLSearchParams({
      payment: paid ? 'success' : 'failed',
      ...(orderNumber ? { order: orderNumber } : {}),
    });
    return NextResponse.redirect(`${SITE_URL}/checkout?${params.toString()}`);
  } catch (err) {
    console.error('tap callback error:', err.message);
    return NextResponse.redirect(`${SITE_URL}/checkout?payment=failed`);
  }
}
