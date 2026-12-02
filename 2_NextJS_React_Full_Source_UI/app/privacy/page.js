'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

// Official store policy copy supplied by the store owner (Jawaly WLL) —
// English and Arabic versions, shown per the active site language.
const CONTENT = {
  "en": {
    "title": "Privacy Policy",
    "updated": "Last updated: 1 December 2026",
    "lead": "JAWALY WLL (CR No. 149249-1) respects your privacy. This policy explains what information we collect on jawalybh.net and how we use it.",
    "sections": [
      {
        "heading": "Information we collect",
        "blocks": [
          {
            "ul": [
              "Name, phone number, email and delivery address you give when ordering",
              "Order details and order history",
              "Basic technical data such as browser type and pages visited"
            ]
          }
        ]
      },
      {
        "heading": "Payment information",
        "blocks": [
          {
            "p": "Card payments are processed securely by our licensed payment provider. We do not see or store your full card number, CVV or card PIN on our website."
          }
        ]
      },
      {
        "heading": "How we use your information",
        "blocks": [
          {
            "ul": [
              "To process, deliver and support your orders",
              "To contact you about your order, warranty or returns",
              "To send offers, only if you agree to receive them",
              "To improve our website and services"
            ]
          }
        ]
      },
      {
        "heading": "Sharing your information",
        "blocks": [
          {
            "p": "We do not sell your personal information. We share it only with delivery companies, our payment provider, and authorities when required by Bahraini law."
          }
        ]
      },
      {
        "heading": "Data security",
        "blocks": [
          {
            "p": "We use reasonable technical and organisational measures to protect your information from loss or misuse. We keep order records only as long as needed to serve you and as required by Bahraini law, such as accounting and VAT records."
          }
        ]
      },
      {
        "heading": "Cookies",
        "blocks": [
          {
            "p": "Our website uses cookies to keep your cart and improve your experience. You can turn off cookies in your browser settings."
          }
        ]
      },
      {
        "heading": "Your rights",
        "blocks": [
          {
            "p": "You can ask us to see, correct or delete your personal information, in line with Bahrain's Personal Data Protection Law (Law No. 30 of 2018)."
          }
        ]
      },
      {
        "heading": "Contact",
        "blocks": [
          {
            "p": "For privacy questions, call +973 1767 0616, WhatsApp +973 6630 9605 or email Jawaly.wll@gmail.com. We may update this policy from time to time; the latest date is shown at the top of this page."
          }
        ]
      }
    ]
  },
  "ar": {
    "title": "سياسة الخصوصية",
    "updated": "آخر تحديث: 1 ديسمبر 2026",
    "lead": "تحترم شركة جوالي ذ.م.م (سجل تجاري رقم 149249-1) خصوصيتك. توضح هذه السياسة المعلومات التي نجمعها عبر موقع jawalybh.net وكيف نستخدمها.",
    "sections": [
      {
        "heading": "المعلومات التي نجمعها",
        "blocks": [
          {
            "ul": [
              "الاسم ورقم الهاتف والبريد الإلكتروني وعنوان التوصيل عند الطلب",
              "تفاصيل الطلبات وسجلها",
              "بيانات تقنية بسيطة مثل نوع المتصفح والصفحات التي تمت زيارتها"
            ]
          }
        ]
      },
      {
        "heading": "معلومات الدفع",
        "blocks": [
          {
            "p": "تتم معالجة الدفع بالبطاقة بشكل آمن عن طريق مزود دفع مرخص. لا نطّلع على رقم البطاقة الكامل أو رمز CVV أو الرقم السري ولا نحتفظ بها في موقعنا."
          }
        ]
      },
      {
        "heading": "كيف نستخدم معلوماتك",
        "blocks": [
          {
            "ul": [
              "لتنفيذ الطلبات وتوصيلها ومتابعتها",
              "للتواصل معك بخصوص الطلب أو الضمان أو الاسترجاع",
              "لإرسال العروض، فقط إذا وافقت على ذلك",
              "لتحسين موقعنا وخدماتنا"
            ]
          }
        ]
      },
      {
        "heading": "مشاركة المعلومات",
        "blocks": [
          {
            "p": "لا نبيع معلوماتك الشخصية. نشاركها فقط مع شركات التوصيل ومزود الدفع، ومع الجهات الرسمية عند الطلب وفق قوانين مملكة البحرين."
          }
        ]
      },
      {
        "heading": "حماية البيانات",
        "blocks": [
          {
            "p": "نتخذ إجراءات تقنية وتنظيمية مناسبة لحماية معلوماتك من الفقدان أو سوء الاستخدام. ونحتفظ بسجلات الطلبات فقط للمدة اللازمة لخدمتك وحسب ما تتطلبه قوانين مملكة البحرين، مثل السجلات المحاسبية وسجلات ضريبة القيمة المضافة."
          }
        ]
      },
      {
        "heading": "ملفات تعريف الارتباط (Cookies)",
        "blocks": [
          {
            "p": "يستخدم موقعنا ملفات تعريف الارتباط لحفظ سلة المشتريات وتحسين تجربتك، ويمكنك إيقافها من إعدادات المتصفح."
          }
        ]
      },
      {
        "heading": "حقوقك",
        "blocks": [
          {
            "p": "يحق لك طلب الاطلاع على بياناتك الشخصية أو تصحيحها أو حذفها، وفقاً لقانون حماية البيانات الشخصية في البحرين (القانون رقم 30 لسنة 2018)."
          }
        ]
      },
      {
        "heading": "التواصل",
        "blocks": [
          {
            "p": "لأي استفسار عن الخصوصية: هاتف +973 1767 0616، واتساب +973 6630 9605، أو البريد الإلكتروني Jawaly.wll@gmail.com. قد نقوم بتحديث هذه السياسة من وقت لآخر، ويظهر تاريخ آخر تحديث أعلى هذه الصفحة."
          }
        ]
      }
    ]
  }
};

export default function PrivacyPage() {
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
