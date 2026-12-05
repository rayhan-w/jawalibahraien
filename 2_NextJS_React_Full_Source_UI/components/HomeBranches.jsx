'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import HomeSectionHeader from '@/components/HomeSectionHeader';

// Store branches / location section (client request, Morslon-style):
// each branch gets a card with an embedded Google Map, address, phone
// and hours, numbered when there is more than one. Branches come from
// settings.branches (JSON) with a single Arad branch as the default,
// so new showrooms can be added later without code changes.
export default function HomeBranches({ branches = [] }) {
  const { lang } = useCart();
  const isAr = lang === 'ar';
  if (!branches || branches.length === 0) return null;
  const multi = branches.length > 1;

  return (
    <section style={{ marginBottom: '45px' }}>
      <HomeSectionHeader
        titleEn="Our Branches"
        titleAr="فروعنا"
        viewAllLink="/about"
      />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '16px',
        }}
      >
        {branches.map((b, i) => {
          const query = encodeURIComponent(b.map_query || b.address || b.name || 'Jawaly Bahrain');
          const mapsLink =
            b.maps_link || `https://www.google.com/maps/search/?api=1&query=${query}`;
          return (
            <div
              key={i}
              style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: '18px',
                overflow: 'hidden',
              }}
            >
              <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                {multi && (
                  <span
                    style={{
                      flex: '0 0 auto',
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      background: 'var(--primary-color, #f97316)',
                      color: '#fff',
                      fontSize: '13px',
                      fontWeight: '800',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {i + 1}
                  </span>
                )}
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: 'var(--text-color)' }}>
                  {isAr && b.name_ar ? b.name_ar : b.name}
                </h3>
              </div>
              <iframe
                title={`Map — ${b.name}`}
                src={`https://www.google.com/maps?q=${query}&output=embed`}
                loading="lazy"
                style={{ width: '100%', height: '230px', border: 0, display: 'block' }}
              />
              <div style={{ padding: '12px 16px 16px', fontSize: '13.5px', color: 'var(--text-color)', lineHeight: 1.55 }}>
                {b.address && (
                  <div>
                    <i className="fa-solid fa-location-dot" style={{ marginInlineEnd: '8px', color: 'var(--text-muted)' }}></i>
                    {isAr && b.address_ar ? b.address_ar : b.address}
                  </div>
                )}
                {b.phone && (
                  <div>
                    <i className="fa-solid fa-phone" style={{ marginInlineEnd: '8px', color: 'var(--text-muted)' }}></i>
                    <span dir="ltr">{b.phone}</span>
                  </div>
                )}
                {b.hours && (
                  <div>
                    <i className="fa-regular fa-clock" style={{ marginInlineEnd: '8px', color: 'var(--text-muted)' }}></i>
                    {b.hours}
                  </div>
                )}
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-block', marginTop: '10px', fontWeight: '700', color: 'var(--primary-color, #f97316)', textDecoration: 'none' }}
                >
                  {isAr ? 'افتح في خرائط جوجل' : 'Open in Google Maps'}{' '}
                  <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '11px' }}></i>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
