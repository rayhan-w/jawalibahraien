'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';

export default function BrandPage() {
  const params = useParams();
  const slug = decodeURIComponent(params?.brand || '');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('popular');

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?brand=${encodeURIComponent(slug)}&sort=${sortBy}&limit=100&light=1`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setProducts(json.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [slug, sortBy]);

  const brandName = products[0]?.brand || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div style={{ maxWidth: '1250px', margin: '0 auto', padding: '25px 15px 70px 15px' }}>
      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
        <i className="fa-solid fa-chevron-right" style={{ fontSize: '10px' }}></i>
        <Link href="/brands" style={{ color: 'inherit', textDecoration: 'none' }}>Brands</Link>
        <i className="fa-solid fa-chevron-right" style={{ fontSize: '10px' }}></i>
        <span style={{ color: '#FF6600', fontWeight: '600' }}>{brandName}</span>
      </div>

      <div
        style={{
          background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
          border: '1px solid #FED7AA',
          borderRadius: '18px',
          padding: '28px 30px',
          marginBottom: '30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div>
          <span style={{ display: 'inline-block', background: '#FF6600', color: '#FFFFFF', fontSize: '11px', fontWeight: '800', padding: '3px 10px', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
            Official Brand
          </span>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#1E293B', margin: '0 0 6px 0', letterSpacing: '-0.3px' }}>
            {brandName}
          </h1>
          <p style={{ fontSize: '14px', color: '#64748B', margin: 0 }}>
            {loading ? 'Loading products…' : `${products.length} ${products.length === 1 ? 'product' : 'products'} from ${brandName} — 100% genuine with official warranty.`}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '13px', color: '#64748B', fontWeight: '600' }}>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: '13.5px', color: '#1E293B', cursor: 'pointer' }}
          >
            <option value="popular">Most Popular</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p style={{ color: '#64748B', fontSize: '14px' }}>Loading products…</p>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 20px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '16px' }}>
          <p style={{ fontSize: '16px', fontWeight: '700', color: '#1E293B', margin: '0 0 8px 0' }}>No products found for this brand</p>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 16px 0' }}>Browse all brands or see the full catalog instead.</p>
          <Link href="/brands" style={{ color: '#FF6600', fontWeight: '700', textDecoration: 'none', marginRight: '18px' }}>All Brands</Link>
          <Link href="/products" style={{ color: '#FF6600', fontWeight: '700', textDecoration: 'none' }}>All Products</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '16px' }}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
