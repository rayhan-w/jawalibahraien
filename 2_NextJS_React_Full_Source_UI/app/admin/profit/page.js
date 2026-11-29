'use client';

import React, { useState, useEffect } from 'react';

export default function AdminProfitPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/profit')
      .then((r) => r.json())
      .then((j) => { if (j.success) setData(j.data); else setError(j.message || 'Failed to load profit report'); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const cards = data ? [
    { label: 'Revenue (items)', value: `${fmt(data.total_revenue)} BHD`, icon: 'fa-money-bill-wave', bg: '#EEF2FF', color: '#4F46E5' },
    { label: 'Cost', value: `${fmt(data.total_cost)} BHD`, icon: 'fa-cart-shopping', bg: '#FEF3C7', color: '#B45309' },
    { label: 'Gross Profit', value: `${fmt(data.gross_profit)} BHD`, icon: 'fa-chart-line', bg: '#ECFDF5', color: '#059669' },
    { label: 'Margin %', value: `${fmt(data.margin_pct)}%`, icon: 'fa-percent', bg: '#FFF7ED', color: '#EA580C' },
  ] : [];

  return (
    <div>
      <div style={{ marginBottom: '25px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', margin: '0 0 4px 0', color: '#0F172A' }}>Profit Report</h2>
        <span style={{ fontSize: '13px', color: '#64748B' }}>Revenue vs cost price, excluding cancelled orders{data ? ` · Order totals: ${fmt(data.order_total)} BHD` : ''}</span>
      </div>
      {error && <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', fontWeight: '600' }}>{error}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '25px' }}>
        {cards.map((c) => (
          <div key={c.label} style={{ background: '#fff', padding: '18px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '45px', height: '45px', borderRadius: '10px', background: c.bg, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}><i className={`fa-solid ${c.icon}`}></i></div>
            <div><div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>{c.label}</div><div style={{ fontSize: '20px', fontWeight: '800', color: '#0F172A' }}>{c.value}</div></div>
          </div>
        ))}
      </div>
      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
        <table className="admin-table">
          <thead><tr><th>Product</th><th>Units</th><th>Revenue (BHD)</th><th>Cost (BHD)</th><th>Profit (BHD)</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}><i className="fa-solid fa-spinner fa-spin" style={{ color: '#FF6600', marginRight: '8px' }}></i> Loading…</td></tr>
            ) : !data || data.per_product.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>No sales data yet. Set cost prices on products to see profit.</td></tr>
            ) : data.per_product.map((p) => (
              <tr key={p.id}>
                <td><div style={{ fontWeight: '700', color: '#0F172A' }}>{p.title || `#${p.id}`}</div></td>
                <td>{p.units}</td>
                <td>{fmt(p.revenue)}</td>
                <td>{fmt(p.cost)}</td>
                <td style={{ fontWeight: '800', color: p.profit >= 0 ? '#059669' : '#DC2626' }}>{fmt(p.profit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
