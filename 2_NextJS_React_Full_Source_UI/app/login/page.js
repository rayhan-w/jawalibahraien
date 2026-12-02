'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';

// Customer login. Session cookie lasts 30 days — log in once and your data
// (name, phone, address, orders) stays saved on this device.
export default function LoginPage() {
  const { lang } = useCart();
  const isAr = lang === 'ar';
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Login failed');
      router.push('/account');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const inputStyle = { width: '100%', padding: '12px 14px', border: '1px solid var(--border-color)', borderRadius: '10px', fontSize: '14.5px', background: 'var(--card-bg)', color: 'var(--text-color)' };

  return (
    <div style={{ maxWidth: '440px', margin: '0 auto', padding: '40px 16px 70px 16px' }}>
      <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '28px 24px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800', margin: '0 0 6px 0', color: 'var(--text-color)' }}>
          {isAr ? 'تسجيل الدخول' : 'Welcome Back'}
        </h1>
        <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', margin: '0 0 20px 0' }}>
          {isAr ? 'سجل دخولك لمتابعة طلباتك وتسريع عملية الشراء.' : 'Log in to track your orders and check out faster.'}
        </p>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input style={inputStyle} value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder={isAr ? 'رقم الهاتف أو البريد الإلكتروني' : 'Phone number or email'} required />
          <input style={inputStyle} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isAr ? 'كلمة المرور' : 'Password'} required />
          {error && <p style={{ color: '#DC2626', fontSize: '13px', margin: 0 }}>{error}</p>}
          <button type="submit" disabled={busy} style={{ background: '#FF6600', color: '#fff', border: 'none', padding: '13px', borderRadius: '10px', fontWeight: '800', fontSize: '15px', cursor: busy ? 'wait' : 'pointer' }}>
            {busy ? '…' : isAr ? 'دخول' : 'Log In'}
          </button>
        </form>
        <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginTop: '18px', textAlign: 'center' }}>
          {isAr ? 'ليس لديك حساب؟' : 'New here?'}{' '}
          <Link href="/register" style={{ color: '#FF6600', fontWeight: '700', textDecoration: 'none' }}>
            {isAr ? 'أنشئ حساباً' : 'Create an account'}
          </Link>
        </p>
        <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'center' }}>
          {isAr ? 'يمكنك أيضاً الشراء كضيف بدون حساب.' : 'You can also shop as a guest — no account needed.'}
        </p>
      </div>
    </div>
  );
}
