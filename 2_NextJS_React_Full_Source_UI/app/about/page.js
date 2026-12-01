'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';

// Official About Us copy supplied by the store owner (Jawaly WLL) —
// English and Arabic versions, shown per the active site language.
const SECTIONS = [
  {
    en: {
      title: 'Who we are',
      body: 'Jawaly WLL is a Bahrain-based company specializing in mobile accessories, electronics, smart gadgets and modern technology, with professional mobile and tablet repair services. Our goal is to make everyday life easier and smarter.',
    },
    ar: {
      title: 'من إحنا؟',
      body: 'إحنا جوالي، شركة بحرينية متخصصة في إكسسوارات الموبايلات والإلكترونيات والأجهزة الذكية وأحدث التقنيات، ونقدم بعد خدمات صيانة الموبايلات والتابلت بكل احترافية. هدفنا نوفر لكم كل شي يخلي حياتكم اليومية أسهل وأذكى.',
    },
  },
  {
    en: {
      title: 'Authenticity & quality',
      body: 'Authenticity and quality are at the heart of our business. We are committed to offering genuine, original products from trusted brands and reliable suppliers, prioritizing quality, performance and safety.',
    },
    ar: {
      title: 'الأصالة والجودة',
      body: 'في جوالي، الأصالة والجودة أساس شغلنا. نلتزم بتوفير منتجات أصلية وأصيلة من علامات تجارية وموردين موثوقين، ونهتم بالجودة والأداء والأمان في اختيار كل منتج.',
    },
  },
  {
    en: {
      title: 'Our products & services',
      body: 'Mobile accessories, cases and screen protection, chargers, cables and power banks, audio devices and smartwatches, gaming and computer accessories, smart home gadgets and appliances, fitness and beauty devices, travel essentials, smart sunglasses, car accessories, and mobile and tablet repairs.',
    },
    ar: {
      title: 'منتجاتنا وخدماتنا',
      body: 'إكسسوارات الموبايلات، الكفرات وحماية الشاشة، الشواحن والكيابل والباور بانك، السماعات والساعات الذكية، إكسسوارات الألعاب والكمبيوتر، أجهزة المنزل الذكي والأجهزة المنزلية، منتجات اللياقة والجمال، مستلزمات السفر، النظارات الذكية وإكسسوارات السيارات، وصيانة الموبايلات والتابلت.',
    },
  },
  {
    en: {
      title: 'Our mission & vision',
      body: 'To provide genuine products at competitive prices and dependable service, and to become one of the most trusted technology retail brands in Bahrain and the GCC.',
    },
    ar: {
      title: 'رسالتنا ورؤيتنا',
      body: 'نوفر لكم منتجات أصلية بأسعار تنافسية وخدمة تعتمدون عليها. وطموحنا نكون من أكثر العلامات التجارية ثقة في البحرين ودول الخليج.',
    },
  },
  {
    en: {
      title: 'Why choose Jawaly?',
      body: 'Genuine products, transparent pricing, secure shopping, convenient delivery, professional technical support, and warranty and after-sales service subject to product policy. Your satisfaction and trust come first.',
    },
    ar: {
      title: 'ليش تختارون جوالي؟',
      body: 'منتجات أصلية، أسعار واضحة، تسوق آمن، توصيل مريح، دعم فني محترف، وضمان وخدمة ما بعد البيع حسب سياسة المنتج. رضاكم وثقتكم أهم شي عندنا.',
    },
  },
  {
    en: {
      title: 'You are always welcome',
      body: 'Visit our physical store in Arad or shop through our website. We strive to make every shopping experience easy, convenient and reliable.',
    },
    ar: {
      title: 'حياكم الله في جوالي',
      body: 'سواء تزورونا في محلنا في عراد أو تتسوقون من موقعنا الإلكتروني، نسعى نوفر لكم تجربة تسوق سهلة ومريحة بكل ثقة.',
    },
  },
];

export default function AboutPage() {
  const { lang } = useCart();
  const isAr = lang === 'ar';

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 15px 70px 15px' }}>
      <div style={{ textAlign: 'center', marginBottom: '18px' }}>
        <img src="/jawali-logo.svg" alt="Jawaly" style={{ width: '190px', maxWidth: '60vw', height: 'auto', display: 'inline-block' }} />
      </div>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-color)', margin: '0 0 8px 0' }}>
          {isAr ? 'من نحن' : 'About Us'}
        </h1>
        <p style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '1.5px', color: '#FF6600', margin: '0 0 8px 0' }}>
          JAWALY WLL · KINGDOM OF BAHRAIN
        </p>
        <p style={{ fontSize: '15px', color: '#64748B', margin: 0 }}>
          {isAr ? 'حياة ذكية • اختيار ذكي' : 'Smart Life • Smart Choice'}
        </p>
      </div>

      <img
        src="/jawali-art.svg"
        alt="Jawaly — Smart Life, Smart Choice"
        style={{ width: '100%', height: 'auto', borderRadius: '18px', display: 'block', marginBottom: '30px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {SECTIONS.map((s, i) => {
          const c = isAr ? s.ar : s.en;
          return (
            <div
              key={i}
              style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: '18px',
                padding: '30px 35px',
                lineHeight: '1.8',
                fontSize: '15px',
                color: 'var(--text-color)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
              }}
            >
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#FF6600', margin: '0 0 12px 0' }}>{c.title}</h3>
              <p style={{ margin: 0 }}>{c.body}</p>
            </div>
          );
        })}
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
