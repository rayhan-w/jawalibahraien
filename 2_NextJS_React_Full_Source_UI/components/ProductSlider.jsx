'use client';

import React, { useEffect, useRef } from 'react';
import ProductCard from './ProductCard';

// Morslon-style product slider: the Featured / Top sections are a
// swipeable horizontal carousel (arrows on desktop, finger-swipe on
// mobile) instead of a static grid — same pattern their site uses.
// Like Morslon's slick sliders it also AUTOPLAYS: it advances one
// card every few seconds, loops back to the start at the end, and
// pauses for a while whenever the visitor touches/swipes it.
export default function ProductSlider({ products = [] }) {
  const trackRef = useRef(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let pausedUntil = 0;
    const pause = () => {
      pausedUntil = Date.now() + 6000;
    };
    el.addEventListener('pointerdown', pause);
    el.addEventListener('touchstart', pause, { passive: true });
    const id = setInterval(() => {
      if (Date.now() < pausedUntil || document.hidden) return;
      if (el.scrollWidth <= el.clientWidth) return;
      const rtl = document.documentElement.dir === 'rtl';
      const before = el.scrollLeft;
      // Step = the REAL slide width + gap, measured live. A fixed
      // pixel step misses the scroll-snap point on phone widths and
      // the mandatory snap pulls the track back — the slider then
      // never advances.
      const slide = el.querySelector('.product-slide');
      const step = slide ? slide.getBoundingClientRect().width + 12 : 244;
      el.scrollBy({ left: step * (rtl ? -1 : 1), behavior: 'smooth' });
      // Reached the end (position did not move) — loop to the start.
      setTimeout(() => {
        if (Math.abs(el.scrollLeft - before) < 5) {
          el.scrollTo({ left: 0, behavior: 'smooth' });
        }
      }, 900);
    }, 3500);
    return () => {
      clearInterval(id);
      el.removeEventListener('pointerdown', pause);
      el.removeEventListener('touchstart', pause);
    };
  }, []);

  const scroll = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const rtl = document.documentElement.dir === 'rtl';
    const amount = el.clientWidth * 0.85 * (dir === 'next' ? 1 : -1) * (rtl ? -1 : 1);
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  if (!products.length) return null;

  return (
    <div className="product-slider-wrap">
      <button
        type="button"
        className="product-slider-arrow prev"
        aria-label="Previous products"
        onClick={() => scroll('prev')}
      >
        <i className="fa-solid fa-chevron-left"></i>
      </button>
      <div className="product-slider-track" ref={trackRef}>
        {products.map((p) => (
          <div className="product-slide" key={p.id}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      <button
        type="button"
        className="product-slider-arrow next"
        aria-label="Next products"
        onClick={() => scroll('next')}
      >
        <i className="fa-solid fa-chevron-right"></i>
      </button>

      <style jsx>{`
        .product-slider-wrap {
          position: relative;
        }
        .product-slider-track {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          padding: 4px 2px 10px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }
        .product-slider-track::-webkit-scrollbar { display: none; }
        .product-slide {
          flex: 0 0 auto;
          width: min(200px, 46vw);
          scroll-snap-align: start;
        }
        @media (min-width: 768px) {
          .product-slide { width: 232px; }
        }
        .product-slider-arrow {
          display: none;
        }
        @media (min-width: 768px) {
          .product-slider-arrow {
            display: flex;
            align-items: center;
            justify-content: center;
            position: absolute;
            top: 38%;
            z-index: 3;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            border: 1px solid var(--border-color);
            background: var(--card-bg);
            color: var(--text-color);
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);
            cursor: pointer;
          }
          .product-slider-arrow.prev { left: -14px; }
          .product-slider-arrow.next { right: -14px; }
          :global([dir='rtl']) .product-slider-arrow.prev { left: auto; right: -14px; }
          :global([dir='rtl']) .product-slider-arrow.next { right: auto; left: -14px; }
          :global([dir='rtl']) .product-slider-arrow i { transform: scaleX(-1); }
        }
      `}</style>
    </div>
  );
}
