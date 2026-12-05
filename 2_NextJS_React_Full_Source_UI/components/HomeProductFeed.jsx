'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';
import { useCart } from '@/context/CartContext';

const PAGE_SIZE = 12;

// Homepage "Our Products" — Morslon-style tabbed section (user asked
// for their layout after visiting morslon.com): category tabs on top,
// the products of the chosen tab in a grid under them. Not one endless
// mixed line: each tab is its own tidy grid. Scrolling still loads the
// tab's next batch automatically (the client's infinite-scroll ask),
// and the "All" tab skips products already shown in Featured / Top
// Seller above so nothing repeats on the page.
export default function HomeProductFeed({ excludeIds = [], categories = [] }) {
  const { lang = 'en' } = useCart();
  const ar = lang === 'ar';
  const [activeCat, setActiveCat] = useState(null); // null = All
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const excludeRef = useRef(new Set((excludeIds || []).map(String)));
  const offsetRef = useRef(0);
  const loadingRef = useRef(false);
  const doneRef = useRef(false);
  const catRef = useRef(null);
  const sentinelRef = useRef(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || doneRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    const myCat = catRef.current;
    try {
      const catParam = myCat ? `&category=${encodeURIComponent(myCat)}` : '';
      const res = await fetch(
        `/api/products?light=1&limit=${PAGE_SIZE}&offset=${offsetRef.current}${catParam}`
      );
      const json = await res.json();
      // Tab switched while this batch was in flight — discard it.
      if (catRef.current !== myCat) return;
      if (!json.success || !Array.isArray(json.data)) {
        doneRef.current = true;
        setDone(true);
        return;
      }
      offsetRef.current += json.data.length;
      const fresh = myCat
        ? json.data
        : json.data.filter((p) => !excludeRef.current.has(String(p.id)));
      if (fresh.length > 0) setItems((prev) => [...prev, ...fresh]);
      if (json.data.length === 0 || offsetRef.current >= (json.total ?? 0)) {
        doneRef.current = true;
        setDone(true);
      }
    } catch {
      // A failed batch simply stops the feed; the sections above still work.
      doneRef.current = true;
      setDone(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);
      // Stall-proofing: batches whose items are all excluded (already
      // shown above) add nothing visible, so the sentinel stays in the
      // trigger zone and IntersectionObserver never fires again. While
      // the sentinel is still within range, keep loading the next batch.
      if (!doneRef.current) {
        requestAnimationFrame(() => {
          const el = sentinelRef.current;
          if (el && el.getBoundingClientRect().top < window.innerHeight + 700) {
            loadMore();
          }
        });
      }
    }
  }, []);

  // First batch + whenever the tab changes.
  useEffect(() => {
    catRef.current = activeCat;
    offsetRef.current = 0;
    doneRef.current = false;
    loadingRef.current = false;
    setItems([]);
    setDone(false);
    loadMore();
  }, [activeCat, loadMore]);

  // Callback ref, NOT a passive effect: the section can render without
  // the sentinel (empty tab), so an effect-based observer may run
  // before the sentinel exists and never attach. A callback ref fires
  // the moment the sentinel actually mounts.
  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;
  const observerRef = useRef(null);
  const setSentinel = useCallback((node) => {
    sentinelRef.current = node;
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
    if (node) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) loadMoreRef.current();
        },
        { rootMargin: '700px 0px' }
      );
      obs.observe(node);
      observerRef.current = obs;
    }
  }, []);

  const tabs = [{ id: null, name: ar ? 'الكل' : 'All', slug: null }, ...categories];
  const activeCategory = categories.find((c) => String(c.id) === String(activeCat));
  const viewAllHref = activeCategory
    ? `/products?category=${activeCategory.slug || activeCategory.id}`
    : '/products';

  return (
    <section className="section" style={{ paddingTop: 8 }}>
      <div className="section-header" style={{ marginBottom: 12 }}>
        <h2>
          <i className="fa-solid fa-bag-shopping"></i>{' '}
          {ar ? 'منتجاتنا' : 'Our Products'}
        </h2>
      </div>

      <div className="our-products-tabs" role="tablist">
        {tabs.map((tab) => {
          const isActive = String(tab.id) === String(activeCat);
          return (
            <button
              key={tab.id ?? 'all'}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`our-tab${isActive ? ' active' : ''}`}
              onClick={() => setActiveCat(tab.id)}
            >
              {ar ? tab.name_ar || tab.name : tab.name}
            </button>
          );
        })}
      </div>

      {items.length > 0 && (
        <div className="product-grid">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {!loading && items.length === 0 && done && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '18px 0 6px' }}>
          {ar ? 'لا توجد منتجات في هذا القسم بعد' : 'No products in this section yet'}
        </p>
      )}

      <div ref={setSentinel} style={{ height: '1px' }} />
      {loading && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '14px 0 4px' }}>
          <i className="fa-solid fa-circle-notch fa-spin"></i>{' '}
          {ar ? 'جارٍ تحميل المزيد من المنتجات…' : 'Loading more products…'}
        </p>
      )}
      {done && items.length > 0 && (
        <div style={{ textAlign: 'center', padding: '16px 0 4px' }}>
          <Link href={viewAllHref} className="btn btn-secondary">
            {ar ? 'عرض الكل' : 'View All'}{' '}
            <i className={`fa-solid fa-arrow-${ar ? 'left' : 'right'}`}></i>
          </Link>
        </div>
      )}

      <style jsx>{`
        .our-products-tabs {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding: 2px 2px 12px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }
        .our-products-tabs::-webkit-scrollbar { display: none; }
        .our-tab {
          flex: 0 0 auto;
          padding: 8px 16px;
          border-radius: 999px;
          border: 1.5px solid var(--border-color);
          background: var(--card-bg);
          color: var(--text-color);
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        .our-tab.active {
          background: var(--primary-color);
          border-color: var(--primary-color);
          color: #fff;
        }
      `}</style>
    </section>
  );
}
