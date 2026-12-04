'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/track';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import ProductDetailActions from '@/components/ProductDetailActions';
import ProductGallery from '@/components/ProductGallery';
import ProductViewCounter from '@/components/ProductViewCounter';
import ProductCommentsSection from '@/components/ProductCommentsSection';
import { brandSlug } from '@/lib/brand';

export default function ProductDetailClientView({ product, related = [] }) {
  const { lang, t, formatPrice, formatNumber } = useCart();

  useEffect(() => {
    if (!product?.id) return;
    trackEvent('view_item', {
      ecommerce: {
        currency: 'BHD',
        value: Number(product.price) || 0,
        items: [
          {
            item_id: String(product.id),
            item_name: product.title,
            price: Number(product.price) || 0,
            quantity: 1,
          },
        ],
      },
    });
  }, [product?.id]);

  const isStockOut = Number(product.stock ?? 0) <= 0;
  const discountPercent =
    product.old_price && Number(product.old_price) > Number(product.price)
      ? Math.round(((Number(product.old_price) - Number(product.price)) / Number(product.old_price)) * 100)
      : null;

  const productTitle = lang === 'ar' && product.title_ar ? product.title_ar : product.title;
  const productDesc = lang === 'ar' && product.description_ar ? product.description_ar : product.description;
  const categoryName = lang === 'ar' && product.category_name_ar ? product.category_name_ar : product.category_name;

  const defaultFeatures =
    lang === 'ar'
      ? ['منتج أصلي ١٠٠٪ معتمد', 'خامات عالية الجودة وتصميم أنيق', 'ضمان رسمي من الوكيل', 'توصيل فوري لجميع محافظات البحرين']
      : ['100% Genuine Authentic Product', 'High Durability & Sleek Design', 'Official Manufacturer Warranty', 'Fast Express Delivery in Bahrain'];

  const featuresSource =
    lang === 'ar' && product.features_ar && product.features_ar.trim() !== ''
      ? product.features_ar
      : product.features;
  const featureList = featuresSource && featuresSource.trim() !== ''
    ? featuresSource.split('\n').map((s) => s.trim()).filter(Boolean)
    : defaultFeatures;
  const productShortDesc =
    lang === 'ar' && product.short_description_ar ? product.short_description_ar : product.short_description;

  return (
    <div style={{ maxWidth: '1250px', margin: '0 auto', padding: '20px 15px 70px 15px' }}>
      {/* Breadcrumb Navigation */}
      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>{t('home')}</Link>
        <i className={`fa-solid ${lang === 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'}`} style={{ fontSize: '10px' }}></i>
        {categoryName ? (
          <Link
            href={`/products?category=${encodeURIComponent(product.category_slug || product.category_name)}`}
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            {categoryName}
          </Link>
        ) : (
          <Link href="/products" style={{ color: 'inherit', textDecoration: 'none' }}>{t('all_products')}</Link>
        )}
        {product.sub_category && (
          <>
            <i className={`fa-solid ${lang === 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'}`} style={{ fontSize: '10px' }}></i>
            <Link
              href={`/products?category=${encodeURIComponent(product.category_slug || product.category_name)}&subcategory=${encodeURIComponent(product.sub_category)}`}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              {product.sub_category}
            </Link>
          </>
        )}
        <i className={`fa-solid ${lang === 'ar' ? 'fa-chevron-left' : 'fa-chevron-right'}`} style={{ fontSize: '10px' }}></i>
        <span style={{ color: '#FF6600', fontWeight: '600' }}>{productTitle}</span>
      </div>

      {/* Main Product Details Card */}
      <div
        className="product-detail-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '40px',
          background: 'var(--card-bg)',
          borderRadius: '20px',
          border: '1px solid var(--border-color)',
          padding: '35px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
        }}
      >
        {/* Left: Product Image & Gallery */}
        <div>
          <ProductGallery
            mainImage={product.image || '/logo.PNG'}
            galleryImages={product.gallery_images}
            badge={lang === 'ar' && product.badge_ar ? product.badge_ar : product.badge}
            isStockOut={isStockOut}
            discountPercent={discountPercent}
          />
        </div>

        {/* Right: Product Info & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Discount Tag */}
          {discountPercent && (
            <div>
              <span
                style={{
                  display: 'inline-block',
                  background: '#FF6600',
                  color: '#FFFFFF',
                  padding: '3px 10px',
                  borderRadius: '20px',
                  fontSize: '11px',
                  fontWeight: '800',
                  letterSpacing: '0.5px',
                }}
              >
                {lang === 'ar' ? `خصم ${formatNumber(discountPercent)}٪` : `-${discountPercent}%`}
              </span>
            </div>
          )}

          {/* Product Title */}
          <h1
            style={{
              fontSize: '26px',
              fontWeight: '800',
              color: 'var(--text-color)',
              margin: 0,
              lineHeight: '1.35',
            }}
          >
            {productTitle}
          </h1>

          {/* View Counter */}
          <div style={{ margin: '4px 0 8px 0' }}>
            <ProductViewCounter productId={product.id} initialViews={Number(product.views || 0)} />
          </div>

          {/* Pricing Row */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '30px', fontWeight: '800', color: '#FF6600' }}>
              {formatPrice(product.price)}
            </span>
            {product.old_price && Number(product.old_price) > Number(product.price) && (
              <span style={{ fontSize: '18px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                {formatPrice(product.old_price)}
              </span>
            )}
            {discountPercent && (
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#FF6600',
                  background: 'rgba(255,102,0,0.1)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                }}
              >
                {lang === 'ar' ? `وفّر ${formatNumber(discountPercent)}٪` : `${discountPercent}% OFF`}
              </span>
            )}
          </div>

          {/* Stock Status Pill & Condition */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '700',
                background: isStockOut ? '#FEF2F2' : '#ECFDF5',
                color: isStockOut ? '#DC2626' : '#059669',
              }}
            >
              <i className={`fa-solid ${isStockOut ? 'fa-circle-xmark' : 'fa-circle-check'}`}></i>
              <span>{isStockOut ? t('stock_out') : t('in_stock')}</span>
            </span>

            {product.condition && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '700',
                  background: String(product.condition).toLowerCase() === 'old' ? '#F1F5F9' : '#EFF6FF',
                  color: String(product.condition).toLowerCase() === 'old' ? '#475569' : '#2563EB',
                  border: `1px solid ${String(product.condition).toLowerCase() === 'old' ? '#CBD5E1' : '#BFDBFE'}`,
                }}
              >
                <i className={`fa-solid ${String(product.condition).toLowerCase() === 'old' ? 'fa-clock-rotate-left' : 'fa-certificate'}`}></i>
                <span>
                  {lang === 'ar'
                    ? (String(product.condition).toUpperCase() === 'OLD' ? 'الحالة: مستعمل نظيف' : 'الحالة: جديد كلياً')
                    : (String(product.condition).toUpperCase() === 'OLD' ? 'Condition: Pre-owned (Used)' : 'Condition: Brand New')}
                </span>
              </span>
            )}
          </div>

          {/* Short Description */}
          <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'var(--text-muted)', margin: 0 }}>
            {productShortDesc || productDesc ||
              (lang === 'ar'
                ? 'استمتع بأداء متقدم، جودة تصنيع أصلية، ومواصفات معتمدة ومضمونة من جوالي تليكوم.'
                : 'Experience premium sound, flagship durability, and authentic craftsmanship backed by official warranty.')}
          </p>

          {/* Warranty Badge */}
          {product.warranty && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#059669', background: '#ECFDF5', padding: '4px 10px', borderRadius: '6px', fontWeight: '700', width: 'fit-content', border: '1px solid #A7F3D0' }}>
              <i className="fa-solid fa-shield-halved"></i>
              <span>{lang === 'ar' ? 'ضمان رسمي معتمد' : product.warranty}</span>
            </div>
          )}

          {/* Bullet Points */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', margin: '4px 0' }}>
            {featureList.map((f, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-color)' }}>
                <i className="fa-solid fa-circle-check" style={{ color: '#FF6600', width: '16px' }}></i>
                <span>{f}</span>
              </div>
            ))}
          </div>

          {/* Action Buttons: Qty, Add to Cart & Buy Now */}
          <ProductDetailActions product={product} isStockOut={isStockOut} />

          {/* Delivery Information Box */}
          <div
            style={{
              marginTop: '10px',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-color)', marginBottom: '2px' }}>
              {lang === 'ar' ? 'معلومات التوصيل والضمان' : 'Delivery & Warranty Information'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <i className="fa-solid fa-truck-fast" style={{ color: '#FF6600', width: '14px' }}></i>
              <span>
                {lang === 'ar' ? 'توصيل سريع بنفس اليوم أو خلال ٢٤ ساعة داخل البحرين' : 'Same-day / 24h express delivery across Bahrain'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <i className="fa-solid fa-money-bill-wave" style={{ color: '#059669', width: '14px' }}></i>
              <span>
                {lang === 'ar' ? 'دفع عند الاستلام وبنفت باي وبطاقات الدفع الإلكتروني' : 'Cash on delivery, BenefitPay & Cards accepted'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <i className="fa-solid fa-shield-halved" style={{ color: '#FF6600', width: '14px' }}></i>
              <span>{t('official_warranty')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Overview Table */}
      <div
        style={{
          marginTop: '40px',
          background: 'var(--card-bg)',
          borderRadius: '18px',
          border: '1px solid var(--border-color)',
          padding: '30px',
        }}
      >
        <div style={{ display: 'flex', gap: '25px', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px', marginBottom: '20px' }}>
          <span style={{ fontSize: '15px', fontWeight: '800', color: '#FF6600', borderBottom: '2px solid #FF6600', paddingBottom: '14px', marginBottom: '-15px' }}>
            {lang === 'ar' ? 'تفاصيل ومواصفات المنتج' : 'Product Overview & Specifications'}
          </span>
        </div>

        <p style={{ fontSize: '14px', lineHeight: '1.8', color: 'var(--text-color)', whiteSpace: 'pre-line' }}>
          {productDesc ||
            (lang === 'ar'
              ? `جهاز ${productTitle} الأصلي يتميز بالجودة العالية والأداء القوي والاعتمادية التي تبحث عنها. متوفر بضمان رسمي من جوالي تليكوم البحرين.`
              : `The authentic ${productTitle} is designed for users who love premium quality, long-lasting reliability, and seamless everyday comfort. Enjoy official warranty from Jawaly Telecom Bahrain.`)}
        </p>

        {/* Specs Table */}
        <div style={{ marginTop: '20px', maxWidth: '600px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '8px 0', fontWeight: '600', color: 'var(--text-muted)' }}>{t('brand')}</td>
                <td style={{ padding: '8px 0', fontWeight: '700', color: 'var(--text-color)' }}>
                  {product.brand ? (
                    <Link href={`/brand/${brandSlug(product.brand)}`} style={{ color: '#FF6600', textDecoration: 'none' }}>
                      {product.brand}
                    </Link>
                  ) : (
                    'Jawaly Telecom'
                  )}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '8px 0', fontWeight: '600', color: 'var(--text-muted)' }}>{t('category')}</td>
                <td style={{ padding: '8px 0', fontWeight: '700', color: 'var(--text-color)' }}>{categoryName || 'Gadgets'}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '8px 0', fontWeight: '600', color: 'var(--text-muted)' }}>
                  {lang === 'ar' ? 'الضمان' : 'Warranty'}
                </td>
                <td style={{ padding: '8px 0', fontWeight: '700', color: '#059669' }}>
                  {lang === 'ar' ? 'ضمان رسمي معتمد' : (product.warranty || 'Official Manufacturer Warranty')}
                </td>
              </tr>
              <tr>
                <td style={{ padding: '8px 0', fontWeight: '600', color: 'var(--text-muted)' }}>
                  {lang === 'ar' ? 'خدمة الشحن' : 'Delivery Service'}
                </td>
                <td style={{ padding: '8px 0', fontWeight: '700', color: 'var(--text-color)' }}>
                  {lang === 'ar' ? 'توصيل فوري لجميع محافظات البحرين' : 'Express Delivery across Bahrain'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Comments & Feedback Section */}
      <ProductCommentsSection productId={product.id} />

      {/* Related Products */}
      {related.length > 0 && (
        <div style={{ marginTop: '45px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '20px', color: 'var(--text-color)' }}>
            {lang === 'ar' ? 'منتجات ذات صلة قد تعجبك' : 'Related Products You May Like'}
          </h2>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
