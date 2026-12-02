'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Official store policy copy supplied by the store owner (Jawaly WLL) —
// English and Arabic versions, shown per the active site language.
const CONTENT = {
  "en": {
    "title": "Terms & Conditions",
    "updated": "Last updated: 1 December 2026",
    "lead": "These terms apply to all purchases on jawalybh.net, operated by JAWALY WLL (CR No. 149249-1), Kingdom of Bahrain. By placing an order, you agree to these terms.",
    "sections": [
      {
        "heading": "Products and prices",
        "blocks": [
          {
            "ul": [
              "All prices are in Bahraini Dinar (BHD) and include VAT where applicable.",
              "We try to show accurate product details and images. Small differences in colour or packaging may occur.",
              "We may change prices or offers at any time. The price at the time of your order is the price you pay."
            ]
          }
        ]
      },
      {
        "heading": "Orders",
        "blocks": [
          {
            "ul": [
              "Your order is confirmed after we accept it and payment is received, or for Cash on Delivery, after we confirm by phone.",
              "We may cancel an order if a product is out of stock or a price is shown wrongly. Any amount paid will be fully refunded.",
              "You can cancel your order free of charge before it is sent for delivery by contacting us by phone or WhatsApp. Any amount paid will be fully refunded."
            ]
          }
        ]
      },
      {
        "heading": "Payment",
        "blocks": [
          {
            "p": "We accept debit and credit cards, BenefitPay and Cash on Delivery. Online payments are processed securely by our licensed payment provider."
          }
        ]
      },
      {
        "heading": "Delivery",
        "blocks": [
          {
            "ul": [
              "We deliver across all governorates of Bahrain.",
              "Orders are delivered within 3 to 24 hours of order confirmation.",
              "After your order is confirmed, we will call you to confirm the delivery time.",
              "Please check the product when you receive it and tell us as soon as possible if anything is damaged or missing."
            ]
          }
        ],
        "anchor": "delivery"
      },
      {
        "heading": "Warranty",
        "blocks": [
          {
            "p": "Products come with the manufacturer's or official warranty shown on the product page. Warranty does not cover physical damage, water damage or misuse."
          }
        ]
      },
      {
        "heading": "Repair services",
        "blocks": [
          {
            "p": "Repair prices are agreed before work starts. Devices left more than 30 days after repair is completed may be subject to a storage charge."
          }
        ]
      },
      {
        "heading": "Returns and refunds",
        "blocks": [
          {
            "p": "Returns and refunds follow our Refund & Return Policy."
          }
        ]
      },
      {
        "heading": "Limitation of liability",
        "blocks": [
          {
            "p": "We are not responsible for indirect loss caused by delays or by using a product in a way it was not designed for."
          }
        ]
      },
      {
        "heading": "Governing law",
        "blocks": [
          {
            "p": "These terms are governed by the laws of the Kingdom of Bahrain."
          }
        ]
      },
      {
        "heading": "Contact",
        "blocks": [
          {
            "p": "Phone +973 1767 0616 · WhatsApp +973 6630 9605 · Jawaly.wll@gmail.com · Arad, Avenue 29, Restaurant Road, Bahrain"
          }
        ]
      }
    ]
  },
  "ar": {
    "title": "الشروط والأحكام",
    "updated": "آخر تحديث: 1 ديسمبر 2026",
    "lead": "تنطبق هذه الشروط على جميع المشتريات عبر موقع jawalybh.net الذي تديره شركة جوالي ذ.م.م (سجل تجاري رقم 149249-1)، مملكة البحرين. بإتمام الطلب فإنك توافق على هذه الشروط.",
    "sections": [
      {
        "heading": "المنتجات والأسعار",
        "blocks": [
          {
            "ul": [
              "جميع الأسعار بالدينار البحريني وتشمل ضريبة القيمة المضافة حيثما تنطبق.",
              "نحرص على دقة وصف المنتجات وصورها، وقد توجد اختلافات بسيطة في اللون أو التغليف.",
              "يجوز لنا تعديل الأسعار أو العروض في أي وقت، ويُعتمد السعر الظاهر وقت الطلب."
            ]
          }
        ]
      },
      {
        "heading": "الطلبات",
        "blocks": [
          {
            "ul": [
              "يتم تأكيد الطلب بعد قبوله واستلام الدفع، أو بعد التأكيد هاتفياً في حالة الدفع عند الاستلام.",
              "يحق لنا إلغاء الطلب إذا نفد المنتج أو ظهر السعر بشكل خاطئ، مع استرجاع كامل المبلغ المدفوع.",
              "يمكنك إلغاء طلبك مجاناً قبل خروجه للتوصيل بالتواصل معنا عبر الهاتف أو الواتساب، مع استرجاع كامل المبلغ المدفوع."
            ]
          }
        ]
      },
      {
        "heading": "الدفع",
        "blocks": [
          {
            "p": "نقبل بطاقات الخصم والائتمان وبنفت باي والدفع عند الاستلام. تتم معالجة المدفوعات الإلكترونية بشكل آمن عن طريق مزود دفع مرخص."
          }
        ]
      },
      {
        "heading": "التوصيل",
        "blocks": [
          {
            "ul": [
              "نوصل لجميع محافظات مملكة البحرين.",
              "يتم توصيل الطلبات خلال 3 إلى 24 ساعة من تأكيد الطلب.",
              "بعد تأكيد الطلب، سنتصل بك لتأكيد موعد التوصيل.",
              "يرجى فحص المنتج عند الاستلام وإبلاغنا بأسرع وقت عن أي تلف أو نقص."
            ]
          }
        ],
        "anchor": "delivery"
      },
      {
        "heading": "الضمان",
        "blocks": [
          {
            "p": "تأتي المنتجات بضمان الشركة المصنعة أو الضمان الرسمي الموضح في صفحة المنتج. لا يشمل الضمان الكسر أو دخول الماء أو سوء الاستخدام."
          }
        ]
      },
      {
        "heading": "خدمات الصيانة",
        "blocks": [
          {
            "p": "يتم الاتفاق على سعر الصيانة قبل البدء. الأجهزة التي لا يتم استلامها خلال 30 يوماً من انتهاء الصيانة قد تخضع لرسوم تخزين."
          }
        ]
      },
      {
        "heading": "الاسترجاع والاستبدال",
        "blocks": [
          {
            "p": "يخضع الاسترجاع والاستبدال لسياسة الاسترجاع الخاصة بنا."
          }
        ]
      },
      {
        "heading": "حدود المسؤولية",
        "blocks": [
          {
            "p": "لسنا مسؤولين عن الأضرار غير المباشرة الناتجة عن التأخير أو استخدام المنتج بطريقة غير مخصصة له."
          }
        ]
      },
      {
        "heading": "القانون المطبق",
        "blocks": [
          {
            "p": "تخضع هذه الشروط لقوانين مملكة البحرين."
          }
        ]
      },
      {
        "heading": "التواصل",
        "blocks": [
          {
            "p": "هاتف +973 1767 0616 · واتساب +973 6630 9605 · Jawaly.wll@gmail.com · عراد، شارع 29، طريق المطاعم، مملكة البحرين"
          }
        ]
      }
    ]
  }
};

export default function TermsPage() {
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
