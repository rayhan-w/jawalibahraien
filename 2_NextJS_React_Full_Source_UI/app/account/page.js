'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';

// Customer account: saved profile (used to prefill checkout) + order
// history. Not logged in → sent to /login.
export default function AccountPage() {
  const { lang } = useCart();
  const isAr = lang === 'ar';
  const router = useRouter();
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth/me');
        const json = await res.json();
        if (!json.data) {
          router.replace('/login');
          return;
        }
        setCustomer(json.data);
        const oRes = await fetch('/api/auth/orders');
        const oJson = await oRes.json();
        if (oJson.success) setOrders(oJson.data || []);
      } catch {}
      setLoading(false);
    })();
  }, [router]);

  const save = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customer),
      });
      const json = await res.json();
      if (json.success) {
        setCustomer(json.data);
        setSavedMsg(isAr ? 'تم الحفظ' : 'Saved');
      }
    } catch {}
    setSaving(false);
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const inputStyle = { width: '100%', padding: '11px 13px', border: '1px solid var(--border-color)', borderRadius: '10px', fontSize: '14px', background: 'var(--card-bg)', color: 'var(--text-color)' };
  const labelStyle = { display: 'block', fontSize: '12.5px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '4px' };

  if (loading) return <div style={{ maxWidth: '900px', margin: '0 auto', padding: '50px 16px' }}><p style={{ color: 'var(--text-muted)' }}>Loading…</p></div>;
  if (!customer) return null;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '30px 16px 70px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '23px', fontWeight: '800', margin: 0, color: 'var(--text-color)' }}>
          {isAr ? 'حسابي' : 'My Account'}
        </h1>
        <button onClick={logout} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--card-bg)', color: 'var(--text-color)', cursor: 'pointer', fontWeight: '600', fontSize: '13.5px' }}>
          <i className="fa-solid fa-right-from-bracket"></i> {isAr ? 'خروج' : 'Log Out'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px', alignItems: 'start' }}>
        {/* Saved profile */}
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '800', margin: '0 0 14px 0', color: 'var(--text-color)' }}>
            {isAr ? 'بياناتي المحفوظة' : 'My Saved Details'}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <label style={labelStyle}>{isAr ? 'الاسم' : 'Name'}</label>
              <input style={inputStyle} value={customer.name || ''} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>{isAr ? 'الهاتف' : 'Phone'}</label>
              <input style={{ ...inputStyle, opacity: 0.65 }} value={customer.phone || ''} readOnly />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input style={inputStyle} value={customer.email || ''} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>{isAr ? 'العنوان' : 'Address'}</label>
              <textarea style={{ ...inputStyle, minHeight: '64px' }} value={customer.address || ''} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder={isAr ? 'المبنى، الشارع، المنطقة' : 'Building, road, block'} />
            </div>
            <div>
              <label style={labelStyle}>{isAr ? 'المنطقة' : 'Area'}</label>
              <input style={inputStyle} value={customer.area || ''} onChange={(e) => setCustomer({ ...customer, area: e.target.value })} placeholder="e.g. Manama" />
            </div>
            <button onClick={save} disabled={saving} style={{ background: '#FF6600', color: '#fff', border: 'none', padding: '11px', borderRadius: '10px', fontWeight: '800', cursor: 'pointer' }}>
              {saving ? '…' : isAr ? 'حفظ' : 'Save Details'}
            </button>
            {savedMsg && <p style={{ color: '#16A34A', fontSize: '13px', margin: 0 }}>{savedMsg}</p>}
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
              {isAr ? 'هذه البيانات تملأ صفحة الدفع تلقائياً في المرة القادمة.' : 'These details prefill the checkout form next time you order.'}
            </p>
          </div>
        </div>

        {/* Order history */}
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: '800', margin: '0 0 14px 0', color: 'var(--text-color)' }}>
            {isAr ? 'طلباتي' : 'My Orders'}
          </h2>
          {orders.length === 0 ? (
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
              {isAr ? 'لا توجد طلبات بعد.' : 'No orders yet.'}{' '}
              <Link href="/products" style={{ color: '#FF6600', fontWeight: '700' }}>{isAr ? 'ابدأ التسوق' : 'Start shopping'}</Link>
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {orders.map((o) => (
                <div key={o.order_number} style={{ border: '1px solid var(--border-color)', borderRadius: '10px', padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                    <span style={{ fontWeight: '800', fontSize: '14px', color: 'var(--text-color)' }}>#{o.order_number}</span>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: '#FF6600', textTransform: 'capitalize' }}>{o.status}</span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {o.created_at ? new Date(o.created_at).toLocaleDateString() : ''} · {o.items.length} {isAr ? 'منتجات' : 'items'} · <b style={{ color: 'var(--text-color)' }}>{o.currency} {Number(o.total).toFixed(3)}</b>
                  </div>
                  <Link href={`/track-order?order=${o.order_number}`} style={{ fontSize: '12.5px', color: '#FF6600', fontWeight: '700', textDecoration: 'none' }}>
                    {isAr ? 'تتبع الطلب' : 'Track order'} →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
