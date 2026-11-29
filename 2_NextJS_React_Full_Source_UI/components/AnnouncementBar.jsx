'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';

export default function AnnouncementBar() {
  const { lang } = useCart();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((json) => {
        if (json && json.data) setSettings(json.data);
      })
      .catch(() => {});
  }, []);

  if (!settings) return null;

  const enabled = settings.announcement_enabled;
  if (!(enabled === 'true' || enabled === true || enabled === '1' || enabled === 1)) return null;

  const text =
    lang === 'ar'
      ? settings.announcement_text_ar || settings.announcement_text || ''
      : settings.announcement_text || '';

  if (!text || !String(text).trim()) return null;

  return (
    <div
      dir="auto"
      style={{
        background: '#0F172A',
        color: '#fff',
        textAlign: 'center',
        fontSize: '13px',
        fontWeight: '600',
        padding: '8px 16px',
        width: '100%',
        lineHeight: '1.4',
      }}
    >
      {text}
    </div>
  );
}
