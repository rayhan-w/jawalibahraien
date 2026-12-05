'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Homepage categories — an auto-sliding row EXACTLY like the brand
// marquee (client's final word, 5 Dec late): the brand strip is
// "perfect", categories should slide side-to-side the same way, only
// a little BIGGER than the brand tiles — "halka ektu", just a touch:
// 122px vs the brands' 112px, with a short photo band so the whole
// tile stays close to a brand card's height. (A first pass at 136px
// with a tall photo read as much bigger — the client pushed back.)
// Real product photo from the category instead of an icon. Categories
// with no product photo — or a photo that fails to load — fall back
// to their icon.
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

      <div className="home-cat-marquee" dir="ltr">
        <div
          className="home-cat-track"
          style={{
            animationDuration: `${Math.max(22, displayCategories.length * 5.5)}s`,
          }}
        >
          {[...displayCategories, ...displayCategories].map((cat, i) => {
            const categoryLabel = lang === 'ar' ? (cat.name_ar || cat.name) : (cat.name || cat.name_ar);
            return (
              <Link
                key={`cat-${cat.id}-${i}`}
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
      </div>

      <style jsx>{`
        .home-cat-marquee {
          overflow: hidden;
          -webkit-mask-image: linear-gradient(to right, transparent, black 2%, black 98%, transparent);
          mask-image: linear-gradient(to right, transparent, black 2%, black 98%, transparent);
        }
        .home-cat-track {
          display: flex;
          gap: 10px;
          width: max-content;
          animation-name: catMarquee;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .home-cat-marquee:hover .home-cat-track {
          animation-play-state: paused;
        }
        @keyframes catMarquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .home-cat-tile {
          flex: 0 0 auto;
          width: 122px;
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
          aspect-ratio: 1 / 0.62;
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
          font-size: 28px;
          color: var(--text-muted);
        }
        .home-cat-tile-name {
          padding: 6px 4px 8px;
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
