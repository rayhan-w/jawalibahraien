'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Official store policy copy supplied by the store owner (Jawaly WLL) —
// English and Arabic versions, shown per the active site language.
const CONTENT = {
  "en": {
    "title": "Refund & Return Policy",
    "updated": "Last updated: 1 December 2026",
    "lead": "At JAWALY WLL (CR No. 149249-1), you can return eligible products within 7 days of delivery if you change your mind, and within 15 days if the product is defective.",
    "sections": [
      {
        "heading": "Conditions for return",
        "blocks": [
          {
            "ul": [
              "The product is unused, in its original condition, with all accessories, manuals and gifts.",
              "The original box and packaging are not damaged, and seals are not broken.",
              "You have the invoice or order number."
            ]
          }
        ]
      },
      {
        "heading": "Items that cannot be returned (change of mind)",
        "blocks": [
          {
            "ul": [
              "Opened or activated smartphones, unless they have a manufacturing defect",
              "Screen protectors, opened earphones and earbuds, for hygiene reasons",
              "Products damaged by misuse, water or a fall",
              "Repair service charges once the repair is done"
            ]
          }
        ]
      },
      {
        "heading": "Damaged or wrong items",
        "blocks": [
          {
            "p": "If a product is defective, damaged, or does not match its description, you can return or replace it within 15 days of receiving it, as provided by Bahrain's Consumer Protection Law (Law No. 35 of 2012). We will replace it or refund you in full, including delivery fees."
          }
        ]
      },
      {
        "heading": "How to return",
        "blocks": []
      },
      {
        "heading": "Refunds",
        "blocks": [
          {
            "ul": [
              "Approved refunds go back to the original payment method.",
              "Once a refund is approved, we issue it within:Credit card: up to 10 days",
              "Debit card or BenefitPay: 24 hours",
              "Cash on Delivery: 3 hours, in cash or by BenefitPay"
            ]
          }
        ]
      },
      {
        "heading": "Exchanges",
        "blocks": [
          {
            "p": "You can exchange an eligible product for another item within 7 days. Any price difference will be paid or refunded."
          }
        ]
      }
    ]
  },
  "ar": {
    "title": "سياسة الاسترجاع والاستبدال",
    "updated": "آخر تحديث: 1 ديسمبر 2026",
    "lead": "في شركة جوالي ذ.م.م (سجل تجاري رقم 149249-1) يمكنك إرجاع المنتجات المؤهلة خلال 7 أيام من تاريخ الاستلام إذا غيّرت رأيك، وخلال 15 يوماً إذا كان المنتج معيباً.",
    "sections": [
      {
        "heading": "شروط الاسترجاع",
        "blocks": [
          {
            "ul": [
              "أن يكون المنتج غير مستخدم وبحالته الأصلية مع جميع الملحقات والكتيبات والهدايا.",
              "أن تكون العلبة الأصلية والتغليف سليمة وغير مفتوحة الختم.",
              "وجود الفاتورة أو رقم الطلب."
            ]
          }
        ]
      },
      {
        "heading": "منتجات لا يمكن إرجاعها (عند تغيير الرأي)",
        "blocks": [
          {
            "ul": [
              "الهواتف التي تم فتحها أو تفعيلها، إلا في حال وجود عيب مصنعي",
              "واقيات الشاشة والسماعات المفتوحة لأسباب صحية",
              "المنتجات التالفة بسبب سوء الاستخدام أو الماء أو السقوط",
              "رسوم خدمة الصيانة بعد إتمامها"
            ]
          }
        ]
      },
      {
        "heading": "المنتجات التالفة أو الخاطئة",
        "blocks": [
          {
            "p": "إذا كان المنتج معيباً أو تالفاً أو غير مطابق للوصف، يحق لك إرجاعه أو استبداله خلال 15 يوماً من تاريخ الاستلام، وفقاً لقانون حماية المستهلك في مملكة البحرين (القانون رقم 35 لسنة 2012)، وسنقوم باستبداله أو استرجاع المبلغ كاملاً شاملاً رسوم التوصيل."
          }
        ]
      },
      {
        "heading": "طريقة الإرجاع",
        "blocks": []
      },
      {
        "heading": "استرجاع المبلغ",
        "blocks": [
          {
            "ul": [
              "يُعاد المبلغ المعتمد إلى نفس وسيلة الدفع الأصلية.",
              "بعد الموافقة على الاسترجاع، نعيد المبلغ خلال:البطاقة الائتمانية: حتى 10 أيام",
              "بطاقة الخصم أو بنفت باي: 24 ساعة",
              "الدفع عند الاستلام: 3 ساعات، نقداً أو عبر بنفت باي"
            ]
          }
        ]
      },
      {
        "heading": "الاستبدال",
        "blocks": [
          {
            "p": "يمكنك استبدال المنتج المؤهل بمنتج آخر خلال 7 أيام، مع دفع أو استرجاع فرق السعر."
          }
        ]
      }
    ]
  }
};

export default function RefundPage() {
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
