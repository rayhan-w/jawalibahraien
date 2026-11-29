import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { brandsFromProducts } from '@/lib/brand';

export async function GET() {
  try {
    let products = db.getMockDb().products;
    if (db.hasDb) {
      try {
        const [rows] = await db.query('SELECT brand, image FROM products');
        if (rows && rows.length > 0) products = rows;
      } catch (err) {
        console.warn('brands: DB read failed, using catalog data', err.message);
      }
    }
    return NextResponse.json({ success: true, data: brandsFromProducts(products) });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
