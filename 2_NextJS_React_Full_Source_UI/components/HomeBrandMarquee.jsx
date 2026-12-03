'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Homepage brand strip (Morslon-style): BIG brand logos in a row that keeps
// auto-sliding (CSS marquee, pauses on hover/touch). Click a logo → that
// brand's products. Logos come from Admin → Brands; until a logo is
// uploaded, the brand name shows as bold text so the strip never looks empty.
export default function HomeBrandMarquee({ brands: initialBrands }) {
  const { lang } = useCart();
  const isAr = lang === 'ar';
  // Start with the server-rendered list, then swap in the live /api/brands
  // data (admin-managed brands + logos) — the homepage is ISR-cached, so
  // this guarantees the strip always matches Admin → Brands.
  const [brands, setBrands] = useState(initialBrands || []);
  useEffect(() => {
    fetch('/api/brands')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data) && json.data.length > 0) setBrands(json.data);
      })
      .catch(() => {});
  }, []);
  if (!brands || brands.length === 0) return null;

  const card = (b, keySuffix) => (
    <Link
      key={b.slug + keySuffix}
      href={`/brand/${b.slug}`}
      className="brand-marquee-card"
      style={{
        flex: '0 0 auto',
        width: '190px',
        textDecoration: 'none',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '16px',
        padding: '18px 14px 14px 14px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
        textAlign: 'center',
      }}
    >
      <span style={{ height: '72px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {b.logo || b.image ? (
          <img
            src={b.logo || b.image}
            alt={b.name}
            loading="lazy"
            style={{ maxWidth: '150px', maxHeight: '72px', objectFit: 'contain' }}
          />
        ) : (
          <span style={{ fontSize: '24px', fontWeight: '900', letterSpacing: '0.4px', color: 'var(--text-color)', textTransform: 'uppercase' }}>
            {b.name}
          </span>
        )}
      </span>
      <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-color)' }}>
        {isAr && b.name_ar ? b.name_ar : b.name}
      </span>
      <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
        {b.count} {isAr ? 'منتجات' : 'products'}
      </span>
    </Link>
  );

  // Duplicate the list so the -50% marquee loop is seamless.
  const loop = [...brands, ...brands];

  return (
    <div
      className="brand-marquee"
      dir="ltr"
      style={{ overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to right, transparent, black 4%, black 96%, transparent)', maskImage: 'linear-gradient(to right, transparent, black 4%, black 96%, transparent)' }}
    >
      <div
        className="brand-marquee-track"
        style={{ display: 'flex', gap: '12px', width: 'max-content', animation: `brandMarquee ${Math.max(18, brands.length * 4)}s linear infinite` }}
      >
        {loop.map((b, i) => card(b, '-' + i))}
      </div>
    </div>
  );
}
