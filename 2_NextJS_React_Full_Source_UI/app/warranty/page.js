'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Official store policy copy supplied by the store owner (Jawaly WLL) —
// English and Arabic versions, shown per the active site language.
const CONTENT = {
  "en": {
    "title": "Warranty & Returns",
    "updated": "Last updated: 1 December 2026",
    "lead": "Every product we sell is covered by warranty and after-sales support, subject to the product policy below.",
    "sections": [
      {
        "heading": "Warranty",
        "blocks": [
          {
            "p": "Products come with the manufacturer's or official warranty shown on the product page. Warranty does not cover physical damage, water damage or misuse."
          }
        ]
      },
      {
        "heading": "Returns and refunds",
        "blocks": [
          {
            "p": "Returns and refunds follow our Refund & Return Policy."
          }
        ],
        "link": {
          "href": "/refund",
          "label": "Read the full Refund & Return Policy →"
        }
      }
    ]
  },
  "ar": {
    "title": "الضمان والاستبدال",
    "updated": "آخر تحديث: 1 ديسمبر 2026",
    "lead": "كل منتج نبيعه مشمول بالضمان وخدمة ما بعد البيع، وفق سياسة المنتج الموضحة أدناه.",
    "sections": [
      {
        "heading": "الضمان",
        "blocks": [
          {
            "p": "تأتي المنتجات بضمان الشركة المصنعة أو الضمان الرسمي الموضح في صفحة المنتج. لا يشمل الضمان الكسر أو دخول الماء أو سوء الاستخدام."
          }
        ]
      },
      {
        "heading": "الاسترجاع والاستبدال",
        "blocks": [
          {
            "p": "يخضع الاسترجاع والاستبدال لسياسة الاسترجاع الخاصة بنا."
          }
        ],
        "link": {
          "href": "/refund",
          "label": "اقرأ سياسة الاسترجاع والاستبدال كاملة ←"
        }
      }
    ]
  }
};

export default function WarrantyPage() {
  const { lang } = useCart();
  const isAr = lang === 'ar';
  const c = isAr ? CONTENT.ar : CONTENT.en;

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 15px 70px 15px' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-color)', margin: '0 0 8px 0' }}>{c.title}</h1>
        <p style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '1.5px', color: '#FF6600', margin: '0 0 8px 0' }}>
          JAWALY WLL · KINGDOM OF BAHRAIN
        </p>
        {c.updated ? <p style={{ fontSize: '13px', color: '#94A3B8', margin: 0 }}>{c.updated}</p> : null}
      </div>

      {c.lead ? (
        <p style={{ fontSize: '15px', lineHeight: '1.8', color: 'var(--text-color)', textAlign: 'center', maxWidth: '760px', margin: '0 auto 30px auto' }}>{c.lead}</p>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {c.sections.map((sec, i) => (
          <div
            key={i}
            id={sec.anchor || undefined}
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '18px',
              padding: '30px 35px',
              lineHeight: '1.8',
              fontSize: '15px',
              color: 'var(--text-color)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
              scrollMarginTop: '110px',
            }}
          >
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#FF6600', margin: '0 0 12px 0' }}>{sec.heading}</h3>
            {sec.blocks.map((b, j) =>
              b.ul ? (
                <ul key={j} style={{ margin: '0 0 10px 0', paddingInlineStart: '22px' }}>
                  {b.ul.map((item, k) => (
                    <li key={k} style={{ marginBottom: '6px' }}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p key={j} style={{ margin: '0 0 10px 0' }}>{b.p}</p>
              )
            )}
            {sec.link ? (
              <p style={{ margin: '8px 0 0 0' }}>
                <Link href={sec.link.href} style={{ color: '#FF6600', fontWeight: '700', textDecoration: 'none' }}>{sec.link.label}</Link>
              </p>
            ) : null}
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: '30px',
          background: '#FFF1E5',
          borderRadius: '12px',
          padding: '18px',
          textAlign: 'center',
          fontSize: '14px',
          color: '#20242B',
        }}
      >
        <div style={{ fontWeight: '700' }}>{isAr ? 'حياة ذكية • اختيار ذكي' : 'Smart Life • Smart Choice'}</div>
        <div>{isAr ? 'عراد، مملكة البحرين' : 'Arad, Kingdom of Bahrain'}</div>
      </div>
    </div>
  );
}
