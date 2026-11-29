import { NextResponse } from 'next/server';
import { requireSuperadmin } from '@/lib/auth';
import db from '@/lib/db';
import { getOrders, getReviews } from '@/lib/store';

export async function GET(req) {
  const denied = requireSuperadmin(req);
  if (denied) return denied;
  try {
    let data;
    if (db.hasDb) {
      try {
        const [settingsRows] = await db.queryStrict('SELECT setting_key, setting_value FROM settings');
        const settings = {};
        (settingsRows || []).forEach((r) => { settings[r.setting_key] = r.setting_value; });
        const tables = {};
        for (const t of ['categories', 'sub_categories', 'products', 'banners', 'coupons', 'payment_methods', 'orders', 'reviews']) {
          const [rows] = await db.queryStrict(`SELECT * FROM ${t}`);
          tables[t] = rows;
        }
        data = {
          exported_at: new Date().toISOString(),
          settings,
          categories: tables.categories,
          sub_categories: tables.sub_categories,
          products: tables.products,
          banners: tables.banners,
          coupons: tables.coupons,
          payment_methods: tables.payment_methods,
          orders: tables.orders,
          reviews: tables.reviews,
        };
      } catch (err) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
      }
    } else {
      const mock = db.getMockDb();
      data = {
        exported_at: new Date().toISOString(),
        settings: mock.settings,
        categories: mock.categories,
        sub_categories: mock.subCategories,
        products: mock.products,
        banners: mock.banners,
        coupons: mock.coupons,
        payment_methods: mock.paymentMethods,
        orders: getOrders(),
        reviews: getReviews(),
      };
    }
    const date = new Date().toISOString().slice(0, 10);
    return new NextResponse(JSON.stringify(data, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="jawali-backup-${date}.json"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
