'use client';

import { useState } from 'react';

// Admin -> Migrate: copies every table from MySQL (TiDB) to Postgres
// (Prisma). Run before flipping DB_DRIVER=pg in Vercel. Safe to re-run;
// each run truncates and recopies the Postgres side.
export default function MigratePage() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  async function run() {
    if (
      !window.confirm(
        'Copy ALL data from MySQL to Postgres now? The Postgres copy will be overwritten.'
      )
    )
      return;
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch('/api/admin/migrate-to-pg', { method: 'POST' });
      const data = await res.json().catch(() => ({
        success: false,
        message: `HTTP ${res.status}`,
      }));
      setResult(data);
    } catch (err) {
      setResult({ success: false, message: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ maxWidth: 760, margin: '40px auto', padding: 24, fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>Database Migration: MySQL → Postgres</h1>
      <p style={{ color: '#475569', lineHeight: 1.6 }}>
        Copies every table (products, orders, customers, settings…) from the
        current MySQL database to the new Prisma Postgres database. The live
        store keeps running on MySQL until DB_DRIVER is flipped in Vercel, so
        this is safe to run and re-run.
      </p>
      <button
        onClick={run}
        disabled={busy}
        style={{
          background: busy ? '#94a3b8' : '#0f3c7d',
          color: '#fff',
          border: 0,
          borderRadius: 10,
          padding: '14px 28px',
          fontSize: 16,
          fontWeight: 700,
          cursor: busy ? 'wait' : 'pointer',
          marginTop: 16,
        }}
      >
        {busy ? 'Copying… do not close this page' : 'Start copy to Postgres'}
      </button>
      {result && (
        <pre
          style={{
            marginTop: 24,
            background: result.success ? '#ecfdf5' : '#fef2f2',
            border: `1px solid ${result.success ? '#10b981' : '#ef4444'}`,
            borderRadius: 10,
            padding: 16,
            overflowX: 'auto',
            fontSize: 13,
          }}
        >
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}
