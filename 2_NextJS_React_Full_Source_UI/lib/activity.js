import db from '@/lib/db';

// In-memory fallback so activity is visible in mock mode too.
function getStore() {
  if (!globalThis.__jawaliActivityLogs) {
    globalThis.__jawaliActivityLogs = [];
  }
  return globalThis.__jawaliActivityLogs;
}

export function getMemoryLogs() {
  return [...getStore()];
}

export async function logActivity(actor, action, details) {
  try {
    const entry = {
      actor: actor || null,
      action: action || '',
      details: details != null ? String(details) : null,
      created_at: new Date().toISOString(),
    };
    const store = getStore();
    store.unshift(entry);
    if (store.length > 200) store.length = 200;

    if (db.hasDb) {
      await db.queryStrict(
        'INSERT INTO activity_logs (actor, action, details) VALUES (?, ?, ?)',
        [entry.actor, entry.action, entry.details]
      );
    }
  } catch {
    // Activity logging must never break the caller.
  }
}
