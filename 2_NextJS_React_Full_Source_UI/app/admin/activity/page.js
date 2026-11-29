'use client';

import React, { useState, useEffect } from 'react';

export default function AdminActivityPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadLogs = async () => {
    try {
      const res = await fetch('/api/admin/activity');
      const json = await res.json();
      if (json.success) {
        setLogs(json.data || []);
      } else {
        setMessage(json.message || 'Failed to load activity log');
      }
    } catch (e) {
      setMessage('Failed to load activity log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLogs(); }, []);

  return (
    <div>
      <div style={{ marginBottom: '25px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', margin: '0 0 4px 0', color: '#0F172A' }}>Activity Log</h2>
        <span style={{ fontSize: '13px', color: '#64748B' }}>Recent admin actions — logins, staff changes, settings updates and more</span>
      </div>

      {message && (
        <div style={{ background: '#FEF2F2', color: '#991B1B', border: '1px solid #FECACA', padding: '12px 16px', borderRadius: '10px', fontSize: '13px', marginBottom: '18px' }}>
          {message}
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
        <table className="admin-table">
          <thead>
            <tr><th>Time</th><th>Actor</th><th>Action</th><th>Details</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '40px' }}>Loading activity...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>No activity recorded yet.</td></tr>
            ) : (
              logs.map((log, i) => (
                <tr key={log.id ?? i}>
                  <td style={{ fontSize: '13px', color: '#475569', whiteSpace: 'nowrap' }}>{log.created_at ? new Date(log.created_at).toLocaleString() : '—'}</td>
                  <td style={{ fontWeight: '700', color: '#0F172A' }}>{log.actor || '—'}</td>
                  <td><code style={{ background: '#FFF7ED', color: '#FF6600', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '700' }}>{log.action}</code></td>
                  <td style={{ fontSize: '13px', color: '#475569' }}>{log.details || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
