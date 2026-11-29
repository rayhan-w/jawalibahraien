import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { SCHEMA_SQL, SEED_SQL } from '@/lib/schemaSql';

// One-time (idempotent) database bootstrap: creates all tables and seeds
// starter data. Protected by the admin middleware (valid admin session
// required). Safe to visit again — CREATE TABLE IF NOT EXISTS and
// INSERT IGNORE make re-runs no-ops for existing data.
function splitStatements(sql) {
  const noComments = sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');
  return noComments
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export async function GET() {
  if (!db.hasDb) {
    return NextResponse.json(
      { success: false, message: 'No database configured. Set DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (and DB_SSL=true for TiDB Cloud) in Vercel first.' },
      { status: 400 }
    );
  }
  try {
    let created = 0;
    for (const stmt of splitStatements(SCHEMA_SQL)) {
      await db.queryStrict(stmt);
      created++;
    }
    let seeded = 0;
    const seedSql = SEED_SQL.replace(/INSERT INTO/g, 'INSERT IGNORE INTO');
    for (const stmt of splitStatements(seedSql)) {
      await db.queryStrict(stmt);
      seeded++;
    }
    const [prod] = await db.queryStrict('SELECT COUNT(*) AS c FROM products');
    const [cats] = await db.queryStrict('SELECT COUNT(*) AS c FROM categories');
    const [pays] = await db.queryStrict('SELECT COUNT(*) AS c FROM payment_methods');
    return NextResponse.json({
      success: true,
      message: 'Database is ready.',
      schema_statements: created,
      seed_statements: seeded,
      counts: { products: prod[0].c, categories: cats[0].c, payment_methods: pays[0].c },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
