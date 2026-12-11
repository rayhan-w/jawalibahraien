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
  if (process.env.DB_DRIVER === 'pg') {
    // Idempotent: CREATE TABLE/INDEX IF NOT EXISTS + trigger refresh.
    // Safe to visit after a deploy that adds indexes; never touches data.
    const { PG_SCHEMA_STATEMENTS } = await import('@/lib/schemaSqlPg');
    let conn;
    try {
      conn = await db.getConnection();
      for (const stmt of PG_SCHEMA_STATEMENTS) await conn.query(stmt);
      const [prod] = await conn.query('SELECT COUNT(*) AS c FROM products');
      return NextResponse.json({
        success: true,
        message: 'Postgres schema/indexes are up to date.',
        counts: { products: Number(prod[0].c) },
      });
    } catch (err) {
      return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    } finally {
      if (conn) conn.release();
    }
  }
  if (!db.hasDb) {
    return NextResponse.json(
      { success: false, message: 'No database configured. Set DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (and DB_SSL=true for TiDB Cloud) in Vercel first.' },
      { status: 400 }
    );
  }
  const conn = await db.getConnection();
  try {
    let created = 0;
    for (const stmt of splitStatements(SCHEMA_SQL)) {
      await conn.query(stmt);
      created++;
    }
    let seeded = 0;
    const seedSql = SEED_SQL.replace(/INSERT INTO/g, 'INSERT IGNORE INTO');
    for (const stmt of splitStatements(seedSql)) {
      await conn.query(stmt);
      seeded++;
    }
    // Idempotent migrations for databases created before these columns
    // existed: check information_schema and ADD COLUMN only when missing,
    // so re-running setup on an up-to-date database is a no-op.
    const migrations = [
      { table: 'products', column: 'cost_price', ddl: 'ALTER TABLE products ADD COLUMN cost_price DECIMAL(12,3) NULL' },
      { table: 'orders', column: 'delivery_zone', ddl: 'ALTER TABLE orders ADD COLUMN delivery_zone VARCHAR(191) NULL' },
      { table: 'admins', column: 'role', ddl: "ALTER TABLE admins ADD COLUMN role VARCHAR(50) NOT NULL DEFAULT 'staff'" },
      { table: 'orders', column: 'customer_id', ddl: 'ALTER TABLE orders ADD COLUMN customer_id BIGINT NULL' },
      { table: 'products', column: 'features_ar', ddl: 'ALTER TABLE products ADD COLUMN features_ar TEXT NULL' },
      { table: 'products', column: 'short_description_ar', ddl: 'ALTER TABLE products ADD COLUMN short_description_ar TEXT NULL' },
      { table: 'categories', column: 'image', ddl: 'ALTER TABLE categories ADD COLUMN image LONGTEXT NULL' },
    ];
    const migrationsApplied = [];
    for (const m of migrations) {
      const [rows] = await conn.query(
        `SELECT COUNT(*) AS c FROM information_schema.COLUMNS
          WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [m.table, m.column]
      );
      if (Number(rows[0].c) === 0) {
        await conn.query(m.ddl);
        migrationsApplied.push(`${m.table}.${m.column}`);
      }
    }
    const [prod] = await conn.query('SELECT COUNT(*) AS c FROM products');
    const [cats] = await conn.query('SELECT COUNT(*) AS c FROM categories');
    const [pays] = await conn.query('SELECT COUNT(*) AS c FROM payment_methods');
    return NextResponse.json({
      success: true,
      message: 'Database is ready.',
      schema_statements: created,
      seed_statements: seeded,
      migrations_applied: migrationsApplied,
      counts: { products: prod[0].c, categories: cats[0].c, payment_methods: pays[0].c },
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  } finally {
    conn.release();
  }
}
