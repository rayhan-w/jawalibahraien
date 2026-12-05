'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Homepage categories — compact photo tiles (client clarified twice:
// the tiles must stay SMALL like the brand tiles, not big Morslon
// squares; but with a real product photo from the category instead of
// a tiny icon). Categories with no product photo — or a photo that
// fails to load — fall back to their icon.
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

  return (
    <section className="category-section" style={{ padding: '8px 0 4px' }}>
      <div className="featured-cat-header">
        <h2 className="featured-cat-title">
          {lang === 'ar' ? 'التصنيفات المميزة' : 'Featured Categories'}
        </h2>
        <Link href="/products" className="featured-cat-view-all">
          {lang === 'ar' ? 'عرض الكل' : 'View All'}{' '}
          <i
            className={`fa-solid ${lang === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'}`}
            style={{ fontSize: '11px', marginInlineStart: '4px' }}
          ></i>
        </Link>
      </div>

      <div className="home-cat-grid">
        {displayCategories.map((cat) => {
          const categoryLabel = lang === 'ar' ? (cat.name_ar || cat.name) : (cat.name || cat.name_ar);
          return (
            <Link
              key={`cat-${cat.id}`}
              href={`/products?category=${cat.slug}`}
              className="home-cat-tile"
            >
              <span className="home-cat-tile-photo">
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
                  />
                ) : (
                  <i className={`fa-solid ${cat.icon || 'fa-box'}`}></i>
                )}
              </span>
              <span className="home-cat-tile-name">{categoryLabel}</span>
            </Link>
          );
        })}
      </div>

      <style jsx>{`
        .home-cat-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
        }
        @media (min-width: 640px) {
          .home-cat-grid { grid-template-columns: repeat(6, 1fr); gap: 12px; }
        }
        @media (min-width: 1024px) {
          .home-cat-grid { grid-template-columns: repeat(8, 1fr); gap: 12px; }
        }
        .home-cat-tile {
          display: flex;
          flex-direction: column;
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          overflow: hidden;
          text-decoration: none;
        }
        .home-cat-tile-photo {
          display: flex;
          align-items: center;
          justify-content: center;
          aspect-ratio: 1 / 1;
          background: var(--bg-color);
          overflow: hidden;
        }
        .home-cat-tile-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .home-cat-tile-photo i {
          font-size: 30px;
          color: var(--text-muted);
        }
        .home-cat-tile-name {
          padding: 7px 4px 9px;
          text-align: center;
          font-size: 12px;
          font-weight: 700;
          color: var(--text-color);
          line-height: 1.3;
        }
      `}</style>
    </section>
  );
}
