'use client';

import React, { useState, useEffect } from 'react';

// Admin → Brands: manage the brand logos shown in the homepage brand slider
// and on /brands. A brand links to products by NAME (products.brand), so the
// name here must match the brand name used on products. Logo can be uploaded
// (PNG keeps its transparency) or pasted as an image URL.
export default function AdminBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const empty = { id: null, name: '', name_ar: '', slug: '', logo: '', sort_order: 0, is_active: 1 };
  const [form, setForm] = useState(empty);

  const load = async () => {
    try {
      const res = await fetch('/api/brands?admin=1');
      const json = await res.json();
      if (json.success) setBrands(json.data || []);
    } catch {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const slugify = (s) =>
    String(s || '').trim().toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const compressLogo = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const max = 700;
          let { width, height } = img;
          if (width > max || height > max) {
            const ratio = Math.min(max / width, max / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          // PNG keeps transparency (brand logos); everything else → JPEG
          resolve(file.type === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.88));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const logo = await compressLogo(file);
      setForm((p) => ({ ...p, logo }));
    } catch {
      alert('ছবি আপলোড করতে সমস্যা হয়েছে।');
    } finally {
      setUploading(false);
    }
  };

  const openNew = () => { setForm(empty); setModal(true); };
  const openEdit = (b) => {
    setForm({
      id: b.id, name: b.name || '', name_ar: b.name_ar || '', slug: b.slug || '',
      logo: b.logo || '', sort_order: b.sort_order || 0, is_active: b.is_active ? 1 : 0,
    });
    setModal(true);
  };

  const save = async () => {
    if (!form.name.trim()) return alert('Brand name দরকার।');
    setSaving(true);
    try {
      const payload = { ...form, slug: form.slug || slugify(form.name), is_active: !!form.is_active };
      const res = await fetch('/api/brands', {
        method: form.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed');
      setModal(false);
      load();
    } catch (err) {
      alert('Save হয়নি: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (b) => {
    if (!confirm(`"${b.name}" brand delete করবেন?`)) return;
    await fetch(`/api/brands?id=${b.id}`, { method: 'DELETE' });
    load();
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '14px' };
  const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '700', marginBottom: '4px', color: '#0F172A' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: '800', margin: 0 }}>Brands (ব্র্যান্ড লোগো)</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Homepage-এর brand slider ও /brands page-এ এই লোগোগুলো বড় করে দেখায়। Brand name অবশ্যই product-এর brand name-এর সাথে মিলতে হবে।
          </p>
        </div>
        <button onClick={openNew} style={{ background: '#FF6600', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}>
          <i className="fa-solid fa-plus"></i> Add Brand
        </button>
      </div>

      {loading ? (
        <p style={{ color: '#64748B' }}>Loading…</p>
      ) : brands.length === 0 ? (
        <p style={{ color: '#64748B' }}>কোনো brand নেই। Setup Database চালালে default brand গুলো আসবে, অথবা Add Brand দিয়ে যোগ করুন।</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '14px' }}>
          {brands.map((b) => (
            <div key={b.id} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', textAlign: 'center', opacity: b.is_active ? 1 : 0.55 }}>
              <div style={{ height: '84px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC', borderRadius: '10px', marginBottom: '10px', padding: '8px' }}>
                {b.logo ? (
                  <img src={b.logo_url || b.logo} alt={b.name} style={{ maxWidth: '100%', maxHeight: '68px', objectFit: 'contain' }} />
                ) : (
                  <span style={{ fontSize: '20px', fontWeight: '800', color: '#94A3B8' }}>{b.name}</span>
                )}
              </div>
              <div style={{ fontWeight: '700', fontSize: '14.5px' }}>{b.name} {b.name_ar ? <span style={{ color: '#94A3B8', fontWeight: '600' }}>· {b.name_ar}</span> : null}</div>
              <div style={{ fontSize: '12px', color: '#94A3B8', marginBottom: '10px' }}>/{b.slug} · sort {b.sort_order} {!b.is_active && '· hidden'}</div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                <button onClick={() => openEdit(b)} style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #E2E8F0', background: '#fff', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Edit</button>
                <button onClick={() => remove(b)} style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onClick={() => setModal(false)}>
          <div style={{ background: '#fff', borderRadius: '14px', width: '100%', maxWidth: '520px', maxHeight: '92vh', overflowY: 'auto', padding: '22px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '800' }}>{form.id ? 'Edit Brand' : 'Add Brand'}</h2>

            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Brand Name * (product-এর brand-এর সাথে মিলতে হবে)</label>
              <input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: form.id ? form.slug : slugify(e.target.value) })} placeholder="e.g. Porodo" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={labelStyle}>Arabic Name</label>
                <input style={inputStyle} value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} placeholder="بورودو" dir="auto" />
              </div>
              <div>
                <label style={labelStyle}>Slug (URL)</label>
                <input style={inputStyle} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="porodo" />
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={labelStyle}>Logo Image</label>
              <div style={{ height: '110px', border: '1px dashed #CBD5E1', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC', marginBottom: '8px', padding: '8px' }}>
                {form.logo ? (
                  <img src={form.logo.startsWith('data:') ? form.logo : form.logo} alt="logo" style={{ maxWidth: '100%', maxHeight: '94px', objectFit: 'contain' }} />
                ) : (
                  <span style={{ color: '#94A3B8', fontSize: '13px' }}>Logo preview</span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <label style={{ padding: '8px 14px', borderRadius: '8px', background: '#0F172A', color: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
                  <i className="fa-solid fa-upload"></i> {uploading ? 'Uploading…' : 'Upload Logo'}
                  <input type="file" accept="image/*" hidden onChange={handleUpload} />
                </label>
                {form.logo && (
                  <button onClick={() => setForm({ ...form, logo: '' })} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#fff', cursor: 'pointer', fontSize: '13px' }}>Remove</button>
                )}
              </div>
              <input style={{ ...inputStyle, marginTop: '8px' }} value={form.logo && !form.logo.startsWith('data:') ? form.logo : ''} onChange={(e) => setForm({ ...form, logo: e.target.value })} placeholder="অথবা logo image URL বসান" />
              <p style={{ fontSize: '12px', color: '#94A3B8', margin: '6px 0 0 0' }}>Transparent PNG logo সবচেয়ে ভালো দেখায়।</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={labelStyle}>Sort Order</label>
                <input style={inputStyle} type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Status</label>
                <select style={inputStyle} value={form.is_active} onChange={(e) => setForm({ ...form, is_active: Number(e.target.value) })}>
                  <option value={1}>Active (দেখাবে)</option>
                  <option value={0}>Hidden</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button onClick={() => setModal(false)} style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#fff', cursor: 'pointer', fontWeight: '600' }}>Cancel</button>
              <button onClick={save} disabled={saving} style={{ padding: '10px 22px', borderRadius: '8px', border: 'none', background: '#FF6600', color: '#fff', cursor: 'pointer', fontWeight: '700' }}>{saving ? 'Saving…' : 'Save Brand'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
