'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

export default function HomeSectionHeader({
  titleEn,
  titleAr,
  titleKey,
  viewAllLink = '/products',
  showTabs = false,
}) {
  const { lang, t } = useCart();

  const title = titleKey
    ? t(titleKey)
    : lang === 'ar'
    ? (titleAr || titleEn)
    : (titleEn || titleAr);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '20px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-color)', margin: 0 }}>
          {title}
        </h2>

        {showTabs && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link
              href="/products"
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                background: 'rgba(255,102,0,0.1)',
                color: '#FF6600',
                fontSize: '12px',
                fontWeight: '700',
                textDecoration: 'none',
              }}
            >
              {t('all_products')}
            </Link>
            <Link
              href="/new-arrivals"
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                background: 'transparent',
                color: 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: '600',
                textDecoration: 'none',
                border: '1px solid var(--border-color)',
              }}
            >
              {t('new_arrivals')}
            </Link>
            <Link
              href="/offers"
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                background: 'transparent',
                color: 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: '600',
                textDecoration: 'none',
                border: '1px solid var(--border-color)',
              }}
            >
              {t('offers')}
            </Link>
          </div>
        )}
      </div>

      {viewAllLink && (
        <Link
          href={viewAllLink}
          style={{
            fontSize: '13px',
            fontWeight: '700',
            color: '#FF6600',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span>{t('view_all')}</span>
          <i className={`fa-solid ${lang === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'}`}></i>
        </Link>
      )}
    </div>
  );
}
