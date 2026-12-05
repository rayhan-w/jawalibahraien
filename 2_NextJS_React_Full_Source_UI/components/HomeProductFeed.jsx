'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import HomeSectionHeader from '@/components/HomeSectionHeader';

const PAGE_SIZE = 12;

// Homepage "All Products" feed with infinite scroll (client request):
// staying on the homepage and scrolling down keeps loading more
// products automatically, batch by batch, until the whole catalogue
// has been shown — no need to open the All Products page. Products
// already displayed in the sections above (Featured / Flash Sale /
// Top Seller) are skipped so nothing repeats on the same page.
export default function HomeProductFeed({ excludeIds = [] }) {
  const excludeRef = useRef(new Set((excludeIds || []).map((id) => String(id))));
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const offsetRef = useRef(0);
  const loadingRef = useRef(false);
  const doneRef = useRef(false);
  const sentinelRef = useRef(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || doneRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const res = await fetch(`/api/products?light=1&limit=${PAGE_SIZE}&offset=${offsetRef.current}`);
      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) {
        doneRef.current = true;
        setDone(true);
        return;
      }
      offsetRef.current += json.data.length;
      const fresh = json.data.filter((p) => !excludeRef.current.has(String(p.id)));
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

  useEffect(() => {
    loadMore();
  }, [loadMore]);

  // Callback ref, NOT a passive effect: the component renders null
  // until the first batch arrives, so on mount the sentinel does not
  // exist yet and an effect-based observer never attaches (the feed
  // stalled after the first batch because of exactly that). A callback
  // ref fires the moment the sentinel actually mounts.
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

  if (!loading && items.length === 0) return null;

  return (
    <section style={{ marginBottom: '45px' }}>
      <HomeSectionHeader
        titleEn="All Products"
        titleAr="جميع المنتجات"
        viewAllLink="/products"
      />
      {items.length > 0 && (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
      <div ref={setSentinel} style={{ height: '1px' }} />
      {loading && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px', padding: '14px 0 4px', margin: 0 }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
          Loading more products…
        </p>
      )}
      {done && items.length > 0 && (
        <div style={{ textAlign: 'center', paddingTop: '16px' }}>
          <Link
            href="/products"
            style={{
              display: 'inline-block',
              padding: '10px 22px',
              borderRadius: '999px',
              border: '1px solid var(--border-color)',
              background: 'var(--card-bg)',
              color: 'var(--text-color)',
              fontSize: '13.5px',
              fontWeight: '700',
              textDecoration: 'none',
            }}
          >
            View All Products
          </Link>
        </div>
      )}
    </section>
  );
}
