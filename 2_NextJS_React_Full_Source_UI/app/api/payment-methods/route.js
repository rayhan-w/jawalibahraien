import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { mapPaymentMethodRow } from '@/lib/rows';

export const revalidate = 30;

export async function GET() {
  try {
    if (db.hasDb) {
      try {
        const [rows] = await db.queryStrict('SELECT * FROM payment_methods');
        const active = rows.map(mapPaymentMethodRow).filter((m) => m.is_active);
        return NextResponse.json({ success: true, data: active }, { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } });
      } catch (err) {
        console.warn('payment-methods: DB read failed, using in-memory data:', err.message);
      }
    }
    const mock = db.getMockDb();
    const active = (mock.paymentMethods || []).filter((m) => m.is_active);
    return NextResponse.json({ success: true, data: active });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
