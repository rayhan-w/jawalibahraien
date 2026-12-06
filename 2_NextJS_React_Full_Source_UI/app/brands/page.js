'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCounts, setShowCounts] = useState(true);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data && json.data.show_brand_counts !== undefined) {
          setShowCounts(json.data.show_brand_counts !== 'false' && json.data.show_brand_counts !== '0');
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch('/api/brands')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setBrands(json.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: '1250px', margin: '0 auto', padding: '25px 15px 70px 15px' }}>
      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
        <i className="fa-solid fa-chevron-right" style={{ fontSize: '10px' }}></i>
        <span style={{ color: '#FF6600', fontWeight: '600' }}>Brands</span>
      </div>

      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1E293B', margin: '0 0 6px 0' }}>Shop by Brand</h1>
        <p style={{ fontSize: '14px', color: '#64748B', margin: 0 }}>
          Browse genuine products from your favourite brands — pick a brand to see all of its products.
        </p>
      </div>

      {loading ? (
        <p style={{ color: '#64748B', fontSize: '14px' }}>Loading brands…</p>
      ) : brands.length === 0 ? (
        <p style={{ color: '#64748B', fontSize: '14px' }}>No brands available yet.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
          {brands.map((b) => (
            <Link
              key={b.slug}
              href={`/brand/${b.slug}`}
              style={{
                textDecoration: 'none',
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '16px',
                padding: '18px 14px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
                textAlign: 'center',
              }}
            >
              {b.image ? (
                <img
                  src={b.image}
                  alt={b.name}
                  style={{ width: '100%', maxWidth: '150px', height: '84px', objectFit: 'contain', borderRadius: '12px', background: '#F8FAFC', padding: '6px' }}
                  loading="lazy"
                />
              ) : (
                <div style={{ width: '84px', height: '84px', borderRadius: '12px', background: '#FFF7ED', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', fontWeight: '800', color: '#FF6600' }}>
                  {b.name.charAt(0)}
                </div>
              )}
              <div style={{ fontSize: '16px', fontWeight: '700', color: '#0F172A' }}>{b.name}</div>
              {showCounts && (
              <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                {b.count} {b.count === 1 ? 'product' : 'products'}
              </div>
              )}
              <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#FF6600' }}>
                View products <i className="fa-solid fa-arrow-right" style={{ fontSize: '10px' }}></i>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
