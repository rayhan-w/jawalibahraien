'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { usePathname } from 'next/navigation';

export default function FloatingQuickCart() {
  const pathname = usePathname();
  const { totalItems, subtotal, formatPrice, formatNumber, lang } = useCart();
  const isAr = lang === 'ar';
  const [footerVisible, setFooterVisible] = useState(false);

  // Hide while the footer is on screen — the pill otherwise floats on top
  // of the footer headings/links while the visitor reads them.
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => setFooterVisible(entries.some((e) => e.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(footer);
    return () => obs.disconnect();
  }, [pathname]);

  // Hide on admin and checkout pages
  if (pathname?.startsWith('/admin') || pathname === '/checkout' || pathname === '/cart') {
    return null;
  }
  if (footerVisible) return null;

  return (
    <Link href="/cart" className="floating-quick-cart" aria-label="View Shopping Cart">
      <div className="quick-cart-top">
        <i className="fa-solid fa-bag-shopping"></i>
        <span>{formatNumber(totalItems)} {isAr ? 'منتج' : (totalItems === 1 ? 'Item' : 'Items')}</span>
      </div>
      <div className="quick-cart-bottom">
        <span>{formatPrice(subtotal)}</span>
      </div>
    </Link>
  );
}
