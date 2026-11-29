'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { trackEvent } from '@/lib/track';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, subtotal, clearCart, lang, t, formatPrice, formatNumber } = useCart();

  const estimatedDelivery = cart.length > 0 ? 1.500 : 0;
  const grandTotal = Math.max(0, subtotal + estimatedDelivery);

  const viewCartFired = useRef(false);
  useEffect(() => {
    if (viewCartFired.current) return;
    if (!cart || cart.length === 0) return;
    viewCartFired.current = true;
    trackEvent('view_cart', {
      ecommerce: {
        currency: 'BHD',
        value: subtotal,
        items: cart.map((item) => ({
          item_id: String(item.id),
          item_name: item.title,
          price: Number(item.price) || 0,
          quantity: item.quantity || item.qty || 1,
        })),
      },
    });
    // Fire once per mount when items are first present
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart]);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 15px 70px 15px' }}>
      {/* Page Title */}
      <div style={{ marginBottom: '25px', textAlign: lang === 'ar' ? 'right' : 'left' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 6px 0', color: 'var(--text-color)' }}>
          {t('shopping_cart')} {cart.length > 0 ? `(${formatNumber(cart.length)} ${lang === 'ar' ? 'منتجات' : (cart.length === 1 ? 'item' : 'items')})` : ''}
        </h1>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          {lang === 'ar'
            ? 'راجع الأجهزة والمنتجات في سلتك ثم تابع للدفع السريع'
            : 'Review your selected gadgets and proceed to fast checkout'}
        </span>
      </div>

      {cart.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '70px 20px',
            background: 'var(--card-bg)',
            borderRadius: '16px',
            border: '1px solid var(--border-color)',
          }}
        >
          <div
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: 'rgba(255,102,0,0.1)',
              color: '#FF6600',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '30px',
              margin: '0 auto 16px auto',
            }}
          >
            <i className="fa-solid fa-cart-shopping"></i>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '8px', color: 'var(--text-color)' }}>
            {t('cart_empty')}
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '380px', margin: '0 auto 20px auto' }}>
            {lang === 'ar'
              ? 'تصفح أحدث الهواتف الذكية، الساعات الأصلية، والإلكترونيات الفاخرة.'
              : 'Browse our catalog of authentic smartphones, smartwatches, and audio gear.'}
          </p>
          <Link
            href="/products"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 26px',
              borderRadius: '8px',
              background: '#FF6600',
              color: '#FFFFFF',
              fontWeight: '700',
              fontSize: '14px',
              textDecoration: 'none',
              boxShadow: '0 4px 14px rgba(255, 102, 0, 0.25)',
            }}
          >
            <span>{t('continue_shopping')}</span>
            <i className={`fa-solid ${lang === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'}`}></i>
          </Link>
        </div>
      ) : (
        <div
          className="cart-layout-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.4fr 0.8fr',
            gap: '30px',
            alignItems: 'start',
          }}
        >
          {/* Left: Cart Items List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {cart.map((item, index) => {
              const itemTitle = lang === 'ar' && item.title_ar ? item.title_ar : item.title;
              const itemQty = item.quantity || item.qty || 1;
              const itemId = item.id !== undefined && item.id !== null ? item.id : index;

              return (
                <div
                  key={itemId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '18px 22px',
                    background: 'var(--card-bg)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '16px',
                    gap: '16px',
                    flexWrap: 'wrap',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                  }}
                >
                  {/* Product Thumbnail & Title */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1', minWidth: '220px' }}>
                    <img
                      src={item.image || '/logo.PNG'}
                      alt={itemTitle}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/logo.PNG';
                      }}
                      style={{
                        width: '64px',
                        height: '64px',
                        objectFit: 'contain',
                        borderRadius: '10px',
                        background: '#FAFAFA',
                        border: '1px solid var(--border-color)',
                        padding: '4px',
                      }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <h3 style={{ fontSize: '15px', fontWeight: '700', margin: 0, color: 'var(--text-color)' }}>
                          {itemTitle}
                        </h3>
                        {item.condition && (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: '800',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: String(item.condition).toLowerCase() === 'old' ? '#F1F5F9' : '#DCFCE7',
                              color: String(item.condition).toLowerCase() === 'old' ? '#475569' : '#15803D',
                            }}
                          >
                            {lang === 'ar'
                              ? (String(item.condition).toUpperCase() === 'OLD' ? 'مستعمل' : 'جديد')
                              : (String(item.condition).toUpperCase() === 'OLD' ? 'Used' : 'New')}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span style={{ fontSize: '15px', fontWeight: '800', color: '#FF6600' }}>
                          {formatPrice(item.price)}
                        </span>
                        {item.old_price && Number(item.old_price) > Number(item.price) && (
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                            {formatPrice(item.old_price)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stepper [ - ] [ 1 ] [ + ] & Trash Icon */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        background: 'var(--bg-color)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => updateQuantity(itemId, itemQty - 1)}
                        style={{
                          width: '32px',
                          height: '32px',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          fontSize: '12px',
                          color: 'var(--text-color)',
                        }}
                        aria-label="Decrease quantity"
                      >
                        <i className="fa-solid fa-minus"></i>
                      </button>
                      <span style={{ width: '36px', textAlign: 'center', fontWeight: '700', fontSize: '13px' }}>
                        {formatNumber(itemQty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(itemId, itemQty + 1)}
                        style={{
                          width: '32px',
                          height: '32px',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          fontSize: '12px',
                          color: 'var(--text-color)',
                        }}
                        aria-label="Increase quantity"
                      >
                        <i className="fa-solid fa-plus"></i>
                      </button>
                    </div>

                    {/* Trash Remove Button */}
                    <button
                      type="button"
                      onClick={() => removeFromCart(itemId)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#94A3B8',
                        cursor: 'pointer',
                        fontSize: '16px',
                        padding: '4px',
                        transition: 'color 0.2s',
                      }}
                      title={lang === 'ar' ? 'حذف المنتج' : 'Remove item'}
                      aria-label="Remove item"
                    >
                      <i className="fa-regular fa-trash-can" style={{ color: '#EF4444' }}></i>
                    </button>
                  </div>
                </div>
              );
            })}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button
                type="button"
                onClick={clearCart}
                style={{
                  background: 'none',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '6px 14px',
                  color: '#EF4444',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <i className="fa-regular fa-trash-can"></i> {lang === 'ar' ? 'تفريغ السلة' : 'Clear Cart'}
              </button>
            </div>
          </div>

          {/* Right: Order Summary Card */}
          <div
            className="checkout-summary-sidebar"
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              position: 'sticky',
              top: '90px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: '800', margin: '0 0 20px 0', color: 'var(--text-color)' }}>
              {lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-color)' }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('subtotal')}</span>
                <span style={{ fontWeight: '700' }}>{formatPrice(subtotal)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-color)' }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('delivery_charge')}</span>
                <span style={{ fontWeight: '700' }}>{formatPrice(estimatedDelivery)}</span>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '14px',
                  marginTop: '4px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                }}
              >
                <span style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-color)' }}>{t('total')}</span>
                <span style={{ fontSize: '22px', fontWeight: '800', color: '#FF6600' }}>
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            {/* Proceed to Checkout Button */}
            <Link
              href="/checkout"
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '10px',
                background: '#FF6600',
                color: '#FFFFFF',
                fontWeight: '700',
                fontSize: '15px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 15px rgba(255, 102, 0, 0.25)',
                marginBottom: '14px',
              }}
            >
              <span>{t('fast_checkout')}</span>
              <i className={`fa-solid ${lang === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right'}`}></i>
            </Link>

            {/* Continue Shopping Link */}
            <div style={{ textAlign: 'center' }}>
              <Link
                href="/products"
                style={{
                  fontSize: '13px',
                  color: 'var(--text-muted)',
                  textDecoration: 'none',
                  fontWeight: '600',
                }}
              >
                {t('continue_shopping')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
