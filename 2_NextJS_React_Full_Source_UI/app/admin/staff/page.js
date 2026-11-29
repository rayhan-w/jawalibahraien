'use client';

import React, { useState, useEffect } from 'react';

export default function AdminStaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(true);
  const [isSuperadmin, setIsSuperadmin] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ username: '', password: '', role: 'staff' });

  const loadStaff = async () => {
    try {
      const res = await fetch('/api/admin/staff');
      const json = await res.json();
      if (json.success) {
        setStaff(json.data || []);
      } else {
        setMessage(json.message || 'Failed to load staff accounts');
      }
    } catch (e) {
      setMessage('Failed to load staff accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/me');
        const json = await res.json();
        if (json.success && json.user?.role === 'superadmin') {
          setIsSuperadmin(true);
          await loadStaff();
        }
      } catch (e) {
        setMessage('Failed to verify your admin role');
      } finally {
        setChecking(false);
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        setForm({ username: '', password: '', role: 'staff' });
        loadStaff();
      } else {
        alert(json.message || 'Operation failed');
        setMessage(json.message || 'Operation failed');
      }
    } catch (err) {
      alert('Server error occurred');
      setMessage('Server error occurred');
    }
  };

  const handleDelete = async (id, username) => {
    if (!confirm(`Are you sure you want to delete the staff account "${username}"?`)) return;
    try {
      const res = await fetch(`/api/admin/staff?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        loadStaff();
      } else {
        alert(json.message || 'Delete failed');
      }
    } catch (e) {
      alert('Server error occurred');
    }
  };

  if (checking) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>Checking access...</div>;
  }

  if (!isSuperadmin) {
    return (
      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '40px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
        <i className="fa-solid fa-user-shield" style={{ fontSize: '36px', color: '#DC2626', marginBottom: '14px' }}></i>
        <h2 style={{ fontSize: '20px', fontWeight: '800', margin: '0 0 6px 0', color: '#0F172A' }}>Access denied — superadmin only</h2>
        <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>Staff accounts can only be managed by the superadmin.</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '25px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', margin: '0 0 4px 0', color: '#0F172A' }}>Staff Accounts</h2>
        <span style={{ fontSize: '13px', color: '#64748B' }}>Create and manage admin and staff logins (superadmin only)</span>
      </div>

      {message && (
        <div style={{ background: '#FEF2F2', color: '#991B1B', border: '1px solid #FECACA', padding: '12px 16px', borderRadius: '10px', fontSize: '13px', marginBottom: '18px' }}>
          {message}
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '22px', marginBottom: '22px', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
        <h3 style={{ margin: '0 0 14px 0', fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>Create Staff Account</h3>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 160px auto', gap: '12px', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>Username *</label>
            <input type="text" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>Password *</label>
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px' }}>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button type="submit" style={{ padding: '10px 20px', borderRadius: '10px', background: '#FF6600', color: '#fff', border: 'none', fontWeight: '700', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fa-solid fa-plus"></i> Create
          </button>
        </form>
      </div>

      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
        <table className="admin-table">
          <thead>
            <tr><th>Username</th><th>Role</th><th>Created</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '40px' }}>Loading staff...</td></tr>
            ) : staff.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>No staff accounts yet. (Staff accounts require a database.)</td></tr>
            ) : (
              staff.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: '700', color: '#0F172A' }}>{s.username}</td>
                  <td><span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'capitalize', background: '#FFF7ED', color: '#FF6600', padding: '4px 10px', borderRadius: '20px' }}>{s.role}</span></td>
                  <td style={{ fontSize: '13px', color: '#475569' }}>{s.created_at ? new Date(s.created_at).toLocaleString() : '—'}</td>
                  <td>
                    <button onClick={() => handleDelete(s.id, s.username)} style={{ background: '#FEE2E2', color: '#EF4444', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }} title="Delete staff account" aria-label="Delete staff account">
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
