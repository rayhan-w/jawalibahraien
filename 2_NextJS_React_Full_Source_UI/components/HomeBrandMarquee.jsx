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
  // Admin → Settings → "Show product counts on brand tiles" — the client
  // wants the choice: a brand with no stock showing "0 products" looks bad,
  // so he can switch counts off (default on).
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
        width: '112px',
        textDecoration: 'none',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '14px',
        padding: '12px 8px 10px 8px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        textAlign: 'center',
      }}
    >
      <span style={{ height: '46px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {b.logo || b.image ? (
          <img
            src={b.logo || b.image}
            alt={b.name}
            loading="lazy"
            style={{ maxWidth: '88px', maxHeight: '46px', objectFit: 'contain' }}
          />
        ) : (
          <span style={{ fontSize: '15px', fontWeight: '900', letterSpacing: '0.3px', color: 'var(--text-color)', textTransform: 'uppercase' }}>
            {b.name}
          </span>
        )}
      </span>
      <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-color)' }}>
        {isAr && b.name_ar ? b.name_ar : b.name}
      </span>
      {showCounts && (
        <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
          {b.count} {isAr ? 'منتجات' : 'products'}
        </span>
      )}
    </Link>
  );

  // Duplicate the list so the -50% marquee loop is seamless.
  const loop = [...brands, ...brands];

  return (
    <div
      className="brand-marquee"
      dir="ltr"
      style={{ overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to right, transparent, black 2%, black 98%, transparent)', maskImage: 'linear-gradient(to right, transparent, black 2%, black 98%, transparent)' }}
    >
      <div
        className="brand-marquee-track"
        style={{ display: 'flex', gap: '10px', width: 'max-content', animation: `brandMarquee ${Math.max(22, brands.length * 5.5)}s linear infinite` }}
      >
        {loop.map((b, i) => card(b, '-' + i))}
      </div>
    </div>
  );
}
