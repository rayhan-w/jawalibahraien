'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';

// Customer registration: name + phone + password. After registering you are
// logged in automatically and stay logged in for 30 days on this device.
export default function RegisterPage() {
  const { lang } = useCart();
  const isAr = lang === 'ar';
  const router = useRouter();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Registration failed');
      router.push('/account');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const inputStyle = { width: '100%', padding: '12px 14px', border: '1px solid var(--border-color)', borderRadius: '10px', fontSize: '14.5px', background: 'var(--card-bg)', color: 'var(--text-color)' };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div style={{ maxWidth: '440px', margin: '0 auto', padding: '40px 16px 70px 16px' }}>
      <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '28px 24px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800', margin: '0 0 6px 0', color: 'var(--text-color)' }}>
          {isAr ? 'إنشاء حساب' : 'Create Your Account'}
        </h1>
        <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', margin: '0 0 20px 0' }}>
          {isAr ? 'حساب واحد يحفظ بياناتك وطلباتك، ويجعل الشراء أسرع.' : 'One account saves your details and orders, and makes checkout faster.'}
        </p>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input style={inputStyle} value={form.name} onChange={set('name')} placeholder={isAr ? 'الاسم الكامل' : 'Full name'} required />
          <input style={inputStyle} value={form.phone} onChange={set('phone')} placeholder={isAr ? 'رقم الهاتف' : 'Phone number'} required />
          <input style={inputStyle} type="email" value={form.email} onChange={set('email')} placeholder={isAr ? 'البريد الإلكتروني (اختياري)' : 'Email (optional)'} />
          <input style={inputStyle} type="password" value={form.password} onChange={set('password')} placeholder={isAr ? 'كلمة المرور (٦ أحرف على الأقل)' : 'Password (at least 6 characters)'} minLength={6} required />
          {error && <p style={{ color: '#DC2626', fontSize: '13px', margin: 0 }}>{error}</p>}
          <button type="submit" disabled={busy} style={{ background: '#FF6600', color: '#fff', border: 'none', padding: '13px', borderRadius: '10px', fontWeight: '800', fontSize: '15px', cursor: busy ? 'wait' : 'pointer' }}>
            {busy ? '…' : isAr ? 'إنشاء الحساب' : 'Create Account'}
          </button>
        </form>
        <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginTop: '18px', textAlign: 'center' }}>
          {isAr ? 'لديك حساب بالفعل؟' : 'Already have an account?'}{' '}
          <Link href="/login" style={{ color: '#FF6600', fontWeight: '700', textDecoration: 'none' }}>
            {isAr ? 'تسجيل الدخول' : 'Log in'}
          </Link>
        </p>
      </div>
    </div>
  );
}
