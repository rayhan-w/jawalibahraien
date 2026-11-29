'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';

export default function HomeNewsletterSection() {
  const { lang } = useCart();
  const isAr = lang === 'ar';
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 5000);
      setEmail('');
    }
  };

  return (
    <section style={{ marginBottom: '20px' }} dir={isAr ? 'rtl' : 'ltr'}>
      <div
        className="newsletter-card-wrapper"
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '18px',
          padding: '30px 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '12px',
              background: 'rgba(255,102,0,0.1)',
              color: '#FF6600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
              flexShrink: 0,
            }}
          >
            <i className="fa-solid fa-envelope"></i>
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '800', margin: '0 0 4px 0', color: 'var(--text-color)' }}>
              {isAr ? 'اشترك في النشرة الإخبارية' : 'Subscribe to Our Newsletter'}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
              {isAr
                ? 'احصل على أحدث العروض والخصومات والمنتجات الحصرية مباشرة.'
                : 'Get the latest deals, new arrivals, and exclusive seasonal promotions.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', flex: '1', maxWidth: '420px', width: '100%', flexWrap: 'wrap' }}>
          <input
            type="email"
            placeholder={isAr ? 'أدخل بريدك الإلكتروني' : 'Enter your email address'}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              flex: '1 1 200px',
              minWidth: 0,
              padding: '12px 16px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              background: 'var(--search-bg)',
              color: 'var(--text-color)',
              fontSize: '13px',
              outline: 'none',
            }}
          />
          <button
            type="submit"
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              background: subscribed ? '#059669' : '#FF6600',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s',
            }}
          >
            {subscribed
              ? (isAr ? 'تم الاشتراك بنجاح!' : 'Subscribed!')
              : (isAr ? 'اشترك الآن' : 'Subscribe')}
          </button>
        </form>
      </div>
    </section>
  );
}
