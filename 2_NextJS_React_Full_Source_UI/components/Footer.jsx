'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';

export default function Footer({ storeName = 'Jawali Telecom' }) {
  const pathname = usePathname();
  const { lang, t, formatNumber } = useCart();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const currentYear = formatNumber(new Date().getFullYear());
  const displayName = lang === 'ar' ? 'جوالي تليكوم' : storeName;

  return (
    <footer
      className="site-main-footer"
      style={{
        background: '#0F172A',
        color: '#94A3B8',
        paddingTop: '50px',
        fontSize: '13px',
        borderTop: '1px solid #1E293B',
        width: '100%',
        clear: 'both',
        position: 'relative',
        zIndex: 10,
      }}
    >
      <div
        style={{
          maxWidth: '1250px',
          margin: '0 auto',
          padding: '0 20px 40px 20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '35px',
        }}
      >
        {/* Brand Column */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <img
              src="/jawali-logo.svg"
              alt={displayName}
              style={{
                height: '40px',
                width: 'auto',
                borderRadius: '8px',
                background: '#FFFFFF',
                padding: '3px 8px',
                display: 'block',
              }}
            />
            <h3 style={{ color: '#FFFFFF', fontSize: '20px', fontWeight: '800', margin: 0, letterSpacing: '-0.3px' }}>
              {displayName}
            </h3>
          </div>

          <p style={{ lineHeight: '1.6', margin: '0 0 18px 0', fontSize: '13px', color: '#94A3B8' }}>
            {lang === 'ar'
              ? 'وجهتك الأولى المعتمدة للهواتف الذكية والساعات الذكية والإلكترونيات الأصلية مع ضمان رسمي وتوصيل فوري لجميع محافظات البحرين.'
              : 'Your trusted online shopping destination for authentic smartphones, smartwatches, and premium gadgets in Bahrain.'}
          </p>

          {/* Social Media Icons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <a
              href="https://www.facebook.com/share/19oQUJNQmU/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="footer-social-btn"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: '#1E293B',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                fontSize: '14px',
                transition: 'all 0.2s',
              }}
            >
              <i className="fa-brands fa-facebook-f"></i>
            </a>
            <a
              href="https://www.instagram.com/jawaly_bh"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="footer-social-btn"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: '#1E293B',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                fontSize: '14px',
                transition: 'all 0.2s',
              }}
            >
              <i className="fa-brands fa-instagram"></i>
            </a>
            <a
              href="https://wa.me/message/RBXVIV5G7WPCO1"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="footer-social-btn"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: '#1E293B',
                color: '#25D366',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                fontSize: '16px',
                transition: 'all 0.2s',
              }}
            >
              <i className="fa-brands fa-whatsapp"></i>
            </a>
          </div>
        </div>

        {/* Shop Column */}
        <div>
          <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: '700', margin: '0 0 16px 0' }}>
            {lang === 'ar' ? 'التسوق' : 'Shop'}
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><Link href="/products" className="footer-link">{t('all_categories') || (lang === 'ar' ? 'الأقسام والتصنيفات' : 'Categories')}</Link></li>
            <li><Link href="/new-arrivals" className="footer-link">{t('new_arrivals')}</Link></li>
            <li><Link href="/offers" className="footer-link">{t('offers')}</Link></li>
            <li><Link href="/offers" className="footer-link">{t('flash_sale')}</Link></li>
          </ul>
        </div>

        {/* Customer Care Column */}
        <div>
          <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: '700', margin: '0 0 16px 0' }}>
            {lang === 'ar' ? 'خدمة العملاء' : 'Customer Care'}
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><Link href="/contact" className="footer-link">{t('contact_us')}</Link></li>
            <li><Link href="/track-order" className="footer-link">{t('track_order')}</Link></li>
            <li><Link href="/terms#delivery" className="footer-link">{lang === 'ar' ? 'الشحن والتوصيل السريع' : 'Shipping & Express Delivery'}</Link></li>
            <li><Link href="/warranty" className="footer-link">{lang === 'ar' ? 'الضمان والاستبدال' : 'Warranty & Returns'}</Link></li>
          </ul>
        </div>

        {/* Company Column */}
        <div>
          <h4 style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: '700', margin: '0 0 16px 0' }}>
            {lang === 'ar' ? 'عن جوالي تليكوم' : 'Company'}
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><Link href="/about" className="footer-link">{t('about_us')}</Link></li>
            <li><Link href="/privacy" className="footer-link">{lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}</Link></li>
            <li><Link href="/terms" className="footer-link">{lang === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'}</Link></li>
            <li><Link href="/refund" className="footer-link">{lang === 'ar' ? 'سياسة الاسترجاع والاستبدال' : 'Refund & Return Policy'}</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        className="footer-bottom"
        style={{
          borderTop: '1px solid #1E293B',
          padding: '20px',
          background: '#0B1120',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            maxWidth: '1250px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <p style={{ margin: 0, fontSize: '13px', color: '#94A3B8', textAlign: 'center' }}>
            © {currentYear} {displayName}. {lang === 'ar' ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
