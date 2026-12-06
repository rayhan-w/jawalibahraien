'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Homepage categories — an auto-sliding row built EXACTLY like the
// brand marquee (client: the brand strip is "perfect", categories
// should slide the same way, just a touch bigger — 128px vs 112px,
// photo band 85px so product photos sit properly without heavy
// cropping (user fine-tuned this live on 6 Dec: not too big, just a
// bit bigger than brand, picture must fit perfectly).
// IMPORTANT: like the brand strip, all sizing here is INLINE styles +
// the global brandMarquee keyframes from globals.css. An earlier
// version used styled-jsx and the tiles rendered unstyled (huge) in
// the client's browser — inline/global styles cannot fail that way.
// Tile photo = a real product photo from the category; categories
// with no photo — or a photo that fails to load — show their icon.
export default function HomeCategorySlider({ categories = [] }) {
  const { lang = 'en' } = useCart();
  const [failedImgs, setFailedImgs] = useState(() => new Set());

  const defaultCats = [
    { id: 1, name: 'Smartphones', name_ar: 'الهواتف الذكية', slug: 'phone', icon: 'fa-mobile-screen-button' },
    { id: 2, name: 'Wireless Earbuds', name_ar: 'سماعات لاسلكية', slug: 'earbuds-audio', icon: 'fa-headphones' },
    { id: 3, name: 'Smartwatches', name_ar: 'ساعات ذكية', slug: 'smartwatches-bands', icon: 'fa-clock' },
    { id: 4, name: 'Power Banks', name_ar: 'بنوك الطاقة', slug: 'power-banks-magsafe', icon: 'fa-battery-full' },
    { id: 5, name: 'Fast Chargers', name_ar: 'شواحن سريعة', slug: 'chargers-cables', icon: 'fa-plug' },
    { id: 6, name: 'Sunglasses', name_ar: 'نظارات شمسية', slug: 'sunglasses-smart-glasses', icon: 'fa-glasses' },
    { id: 7, name: 'Cases & Covers', name_ar: 'كفرات وحماية', slug: 'cover', icon: 'fa-shield-halved' },
    { id: 8, name: 'Car Accessories', name_ar: 'إكسسوارات سيارات', slug: 'car-accessories', icon: 'fa-car' },
    { id: 9, name: 'Camera & Drones', name_ar: 'كاميرات وطائرات درون', slug: 'camera-photography', icon: 'fa-camera' },
    { id: 10, name: 'Gaming Gear', name_ar: 'ملحقات الألعاب', slug: 'computer-gaming', icon: 'fa-gamepad' },
  ];

  const displayCategories =
    Array.isArray(categories) && categories.length > 0 ? categories : defaultCats;

  const tile = (cat, keySuffix) => {
    const categoryLabel = lang === 'ar' ? (cat.name_ar || cat.name) : (cat.name || cat.name_ar);
    return (
      <Link
        key={`cat-${cat.id}${keySuffix}`}
        href={`/products?category=${cat.slug}`}
        style={{
          flex: '0 0 auto',
          width: '128px',
          textDecoration: 'none',
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '14px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <span
          style={{
            height: '85px',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#fff',
            overflow: 'hidden',
          }}
        >
          {cat.image && !failedImgs.has(cat.id) ? (
            <img
              src={cat.image}
              alt={categoryLabel}
              loading="lazy"
              onError={() =>
                setFailedImgs((prev) => {
                  const next = new Set(prev);
                  next.add(cat.id);
                  return next;
                })
              }
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', background: '#fff' }}
            />
          ) : (
            <i className={`fa-solid ${cat.icon || 'fa-box'}`} style={{ fontSize: '26px', color: 'var(--text-muted)' }}></i>
          )}
        </span>
        <span
          style={{
            padding: '6px 4px 8px',
            textAlign: 'center',
            fontSize: '12px',
            fontWeight: '700',
            color: 'var(--text-color)',
            lineHeight: '1.3',
          }}
        >
          {categoryLabel}
        </span>
      </Link>
    );
  };

  // Duplicate the list so the -50% marquee loop is seamless.
  const loop = [...displayCategories, ...displayCategories];

  return (
    <section className="category-section" style={{ padding: '8px 0 4px' }}>
      <div className="featured-cat-header">
        <h2 className="featured-cat-title">
          {lang === 'ar' ? 'التصنيفات المميزة' : 'Featured Categories'}
        </h2>
        <Link href="/categories" className="featured-cat-view-all">
          {lang === 'ar' ? 'عرض الكل' : 'View All'}{' '}
          <i
            className={`fa-solid ${lang === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'}`}
            style={{ fontSize: '11px', marginInlineStart: '4px' }}
          ></i>
        </Link>
      </div>

      <div
        dir="ltr"
        style={{
          overflow: 'hidden',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 2%, black 98%, transparent)',
          maskImage: 'linear-gradient(to right, transparent, black 2%, black 98%, transparent)',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '10px',
            width: 'max-content',
            animation: `brandMarquee ${Math.max(22, displayCategories.length * 5.5)}s linear infinite`,
          }}
        >
          {loop.map((cat, i) => tile(cat, '-' + i))}
        </div>
      </div>
    </section>
  );
}
