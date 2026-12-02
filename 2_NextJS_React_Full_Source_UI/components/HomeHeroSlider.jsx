'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Full-image hero slider (Morslon-style): the whole hero area IS the banner
// picture uploaded in Admin → Banners. Any image shape works — it fills the
// hero (cover) and the WHOLE slide is clickable to the banner's link
// (e.g. an offer banner goes to /offers). Auto-slides every 5.5s, swipe on
// mobile, arrows + dots. Title/subtitle, when set in admin, show as a
// subtle bottom overlay; the button uses the banner's primary link.
export default function HomeHeroSlider({ initialSlides }) {
  const { lang } = useCart();
  const isAr = lang === 'ar';
  const [slides, setSlides] = useState(
    Array.isArray(initialSlides) && initialSlides.length > 0 ? initialSlides : []
  );
  const [current, setCurrent] = useState(0);
  const [touchX, setTouchX] = useState(null);

  useEffect(() => {
    if (Array.isArray(initialSlides) && initialSlides.length > 0) {
      setSlides(initialSlides);
      return;
    }
    fetch('/api/banners')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data) && json.data.length > 0) setSlides(json.data);
      })
      .catch(() => {});
  }, [initialSlides]);

  const go = useCallback(
    (dir) => setCurrent((prev) => (prev + dir + slides.length) % slides.length),
    [slides.length]
  );

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => go(1), 5500);
    return () => clearInterval(timer);
  }, [slides.length, go]);

  if (!slides.length) return null;
  const linkOf = (s) => s.cta_primary_link || s.link || s.button_link || '/products';

  return (
    <div
      className="hero-slider"
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX === null) return;
        const diff = touchX - e.changedTouches[0].clientX;
        if (diff > 40) go(1);
        else if (diff < -40) go(-1);
        setTouchX(null);
      }}
      style={{
        position: 'relative',
        borderRadius: '20px',
        overflow: 'hidden',
        border: '1px solid var(--border-color)',
        height: 'clamp(210px, 36vw, 430px)',
        background: '#FFF4EA',
        boxShadow: '0 4px 20px rgba(255, 102, 0, 0.05)',
      }}
    >
      {slides.map((s, i) => {
        const title = isAr ? s.title_ar || s.title : s.title;
        const subtitle = isAr ? s.subtitle_ar || s.subtitle : s.subtitle;
        const badge = isAr ? s.badge_ar || s.badge : s.badge;
        const btnText = isAr
          ? s.cta_primary_ar || s.button_text_ar || s.cta_primary || s.button_text
          : s.cta_primary || s.button_text;
        return (
          <div
            key={s.id || i}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: i === current ? 1 : 0,
              pointerEvents: i === current ? 'auto' : 'none',
              transition: 'opacity 0.6s ease',
            }}
          >
            <Link
              href={linkOf(s)}
              style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}
              aria-label={title || 'Banner'}
            >
              {s.image ? (
                <img
                  src={s.image}
                  alt={s.alt || title || 'Banner'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #FF6600 0%, #FF8A3D 100%)' }} />
              )}
              {(title || badge) && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: '46px 22px 16px 22px',
                    background: 'linear-gradient(to top, rgba(10,10,15,0.72) 0%, rgba(10,10,15,0.25) 60%, transparent 100%)',
                    color: '#FFFFFF',
                    textAlign: isAr ? 'right' : 'left',
                  }}
                >
                  {badge && (
                    <span style={{ display: 'inline-block', background: '#FF6600', color: '#fff', fontSize: '10px', fontWeight: '800', padding: '3px 10px', borderRadius: '20px', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '8px' }}>
                      {badge}
                    </span>
                  )}
                  {title && (
                    <div style={{ fontSize: 'clamp(17px, 2.6vw, 28px)', fontWeight: '800', lineHeight: 1.25, maxWidth: '640px' }}>{title}</div>
                  )}
                  {subtitle && (
                    <div style={{ fontSize: 'clamp(12px, 1.6vw, 14px)', opacity: 0.92, marginTop: '4px', maxWidth: '560px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{subtitle}</div>
                  )}
                  {btnText && (
                    <span style={{ display: 'inline-block', marginTop: '10px', background: '#FFFFFF', color: '#E85D04', fontSize: '12px', fontWeight: '800', padding: '7px 16px', borderRadius: '20px' }}>
                      {btnText} {isAr ? '←' : '→'}
                    </span>
                  )}
                </div>
              )}
            </Link>
          </div>
        );
      })}

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => go(-1)}
            style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', [isAr ? 'right' : 'left']: '12px', zIndex: 3, width: '36px', height: '36px', borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.9)', color: '#E85D04', cursor: 'pointer', fontSize: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.18)' }}
          >
            <i className={`fa-solid fa-chevron-${isAr ? 'right' : 'left'}`}></i>
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => go(1)}
            style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', [isAr ? 'left' : 'right']: '12px', zIndex: 3, width: '36px', height: '36px', borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.9)', color: '#E85D04', cursor: 'pointer', fontSize: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.18)' }}
          >
            <i className={`fa-solid fa-chevron-${isAr ? 'left' : 'right'}`}></i>
          </button>
          <div style={{ position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', zIndex: 3, display: 'flex', gap: '6px' }}>
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setCurrent(i)}
                style={{ width: i === current ? '22px' : '8px', height: '8px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: i === current ? '#FF6600' : 'rgba(255,255,255,0.75)', transition: 'all 0.3s' }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
