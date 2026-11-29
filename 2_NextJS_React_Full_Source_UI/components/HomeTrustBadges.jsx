'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';

export default function HomeTrustBadges() {
  const { lang } = useCart();
  const isAr = lang === 'ar';

  const badges = isAr
    ? [
        {
          icon: 'fa-solid fa-truck-fast',
          color: '#FF6600',
          bg: 'rgba(255,102,0,0.1)',
          title: 'توصيل سريع وموثوق',
          sub: 'لجميع مناطق ومحافظات البحرين',
        },
        {
          icon: 'fa-solid fa-shield-halved',
          color: '#059669',
          bg: 'rgba(5,150,105,0.1)',
          title: 'دفع آمن ومحمي ١٠٠٪',
          sub: 'BenefitPay والدفع عند الاستلام',
        },
        {
          icon: 'fa-solid fa-rotate-left',
          color: '#D97706',
          bg: 'rgba(217,119,6,0.1)',
          title: 'استبدال وضمان معتمد',
          sub: 'ضمان رسمي واسترجاع خلال ٧ أيام',
        },
        {
          icon: 'fa-solid fa-headset',
          color: '#4F46E5',
          bg: 'rgba(79,70,229,0.1)',
          title: 'خدمة عملاء ٢٤/٧',
          sub: 'دعم مباشر عبر الهاتف والواتساب',
        },
      ]
    : [
        {
          icon: 'fa-solid fa-truck-fast',
          color: '#FF6600',
          bg: 'rgba(255,102,0,0.1)',
          title: 'Fast Delivery',
          sub: 'Across all Bahrain governorates',
        },
        {
          icon: 'fa-solid fa-shield-halved',
          color: '#059669',
          bg: 'rgba(5,150,105,0.1)',
          title: 'Secure Payment',
          sub: 'BenefitPay & Cash on Delivery',
        },
        {
          icon: 'fa-solid fa-rotate-left',
          color: '#D97706',
          bg: 'rgba(217,119,6,0.1)',
          title: 'Easy Warranty & Returns',
          sub: 'Official warranty & 7 days returns',
        },
        {
          icon: 'fa-solid fa-headset',
          color: '#4F46E5',
          bg: 'rgba(79,70,229,0.1)',
          title: '24/7 Dedicated Support',
          sub: 'Direct phone & WhatsApp assistance',
        },
      ];

  return (
    <section style={{ marginBottom: '45px' }} dir={isAr ? 'rtl' : 'ltr'}>
      <div
        className="home-trust-features-card"
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          padding: '24px 30px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
          }}
        >
          {badges.map((b, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: b.bg,
                  color: b.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  flexShrink: 0,
                }}
              >
                <i className={b.icon}></i>
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-color)' }}>
                  {b.title}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {b.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
