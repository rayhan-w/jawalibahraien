import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { imgVersion } from '@/lib/rows';

export const revalidate = 900;

export const metadata = {
  title: 'All Categories | Jawaly Bahrain',
  description: 'Browse all product categories at Jawaly Bahrain — smartphones, gadgets and tech accessories with photos.',
};

async function getCategories() {
  try {
    let categories = [];
    try {
      const [rows] = await pool.query('SELECT id, name, name_ar, slug, icon, sort_order, image FROM categories ORDER BY sort_order ASC, id ASC');
      categories = rows;
    } catch {
      // categories.image column may not exist yet (setup migration
      // pending) — fall back to the column list without it.
      const [rows] = await pool.query('SELECT id, name, name_ar, slug, icon, sort_order FROM categories ORDER BY sort_order ASC, id ASC');
      categories = rows;
    }
    // Tile photo priority: (1) the category's OWN image uploaded in
    // Admin → Categories; (2) the newest product photo in the category
    // (client wants real product pictures on the tiles, not icons);
    // (3) the category icon. Data-URI images go through image routes.
    try {
      const [imgs] = await pool.query(
        `SELECT p.category_id, p.id, p.image FROM products p
         WHERE p.image IS NOT NULL AND p.image <> ''
         ORDER BY p.id DESC`
      );
      const byCat = new Map();
      for (const row of imgs || []) {
        const key = String(row.category_id);
        if (!byCat.has(key)) {
          byCat.set(
            key,
            String(row.image).startsWith('data:')
              ? `/api/products/${row.id}/image?v=${imgVersion(row.image)}`
              : row.image
          );
        }
      }
      for (const c of categories || []) {
        const own = c.image ? String(c.image) : '';
        if (own.startsWith('data:')) c.image = `/api/categories/${c.id}/image?v=${imgVersion(own)}`;
        else if (own) c.image = own;
        else c.image = byCat.get(String(c.id)) || '';
      }
    } catch {}
    return categories || [];
  } catch (e) {
    console.error('Error fetching categories:', e);
    return [];
  }
}

// "View All" destination for the homepage category strip (client request,
// 6 Dec): customers asked to see EVERY category at once, with its picture,
// instead of the auto-sliding strip or a plain name list. Tiles use the
// same photo priority as the homepage (own uploaded image, else newest
// product photo, else icon) and link into the shop filtered by category.
export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div style={{ maxWidth: '1250px', margin: '0 auto', padding: '25px 15px 70px 15px' }}>
      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
        <i className="fa-solid fa-chevron-right" style={{ fontSize: '10px' }}></i>
        <span style={{ color: '#FF6600', fontWeight: '600' }}>Categories</span>
      </div>

      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-color)', margin: '0 0 6px 0' }}>
          All Categories <span style={{ fontSize: '16px', color: 'var(--text-muted)', fontWeight: 600 }}>· جميع الفئات</span>
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
          Pick a category to see its products.
        </p>
      </div>

      {categories.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No categories available yet.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '14px' }}>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              style={{
                textDecoration: 'none',
                background: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: '14px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <span style={{ height: '110px', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {cat.image ? (
                  <img src={cat.image} alt={cat.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#fff' }} />
                ) : (
                  <i className={`fa-solid ${cat.icon || 'fa-box'}`} style={{ fontSize: '34px', color: '#FF6600' }}></i>
                )}
              </span>
              <span style={{ padding: '10px 8px 12px', textAlign: 'center' }}>
                <span style={{ display: 'block', fontSize: '13.5px', fontWeight: '700', color: 'var(--text-color)', lineHeight: 1.3 }}>{cat.name}</span>
                {cat.name_ar && cat.name_ar !== cat.name ? (
                  <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{cat.name_ar}</span>
                ) : null}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
