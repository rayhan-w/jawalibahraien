import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import pg from 'pg';
import { requireSuperadmin } from '@/lib/auth';
import {
  PG_SCHEMA_STATEMENTS,
  PG_TABLES_IN_ORDER,
  PG_IDENTITY_TABLES,
} from '@/lib/schemaSqlPg';

// One-shot MySQL (TiDB) -> Postgres (Prisma) data copy, run from
// Admin -> Migrate before flipping DB_DRIVER=pg. Idempotent: creates the
// schema if needed, truncates the Postgres tables and recopies everything,
// so a timed-out run can simply be repeated. Source and target pools are
// built directly from env (DB_* and DATABASE_URL_PG), independent of the
// live driver, so this also works for a re-copy after cutover.
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

function pgValue(v) {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  if (Buffer.isBuffer(v)) return v.toString('utf8');
  if (typeof v === 'object') return JSON.stringify(v); // orders.items JSON
  return v;
}

export async function POST(req) {
  const denied = requireSuperadmin(req);
  if (denied) return denied;

  if (!process.env.DATABASE_URL_PG) {
    return NextResponse.json(
      { success: false, message: 'DATABASE_URL_PG is not set in Vercel env yet.' },
      { status: 400 }
    );
  }
  if (!process.env.DB_HOST) {
    return NextResponse.json(
      { success: false, message: 'MySQL source env (DB_HOST etc.) is not set.' },
      { status: 400 }
    );
  }

  const started = Date.now();
  const src = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    ssl:
      process.env.DB_SSL === 'true'
        ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
        : undefined,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 4,
  });
  const dst = new pg.Pool({
    connectionString: process.env.DATABASE_URL_PG,
    max: 4,
    ssl: { rejectUnauthorized: false },
  });

  try {
    for (const stmt of PG_SCHEMA_STATEMENTS) {
      await dst.query(stmt);
    }
    await dst.query(
      `TRUNCATE TABLE ${PG_TABLES_IN_ORDER.join(', ')} RESTART IDENTITY CASCADE`
    );

    const counts = {};
    for (const table of PG_TABLES_IN_ORDER) {
      let copied = 0;
      let offset = 0;
      const CHUNK = 100;
      for (;;) {
        const [rows] = await src.query(
          `SELECT * FROM \`${table}\` LIMIT ${CHUNK} OFFSET ${offset}`
        );
        if (!rows.length) break;
        const cols = Object.keys(rows[0]);
        const colSql = cols.map((c) => `"${c}"`).join(', ');
        const tuples = [];
        const params = [];
        rows.forEach((row, r) => {
          const marks = cols.map((c, i) => `$${r * cols.length + i + 1}`);
          tuples.push(`(${marks.join(', ')})`);
          cols.forEach((c) => params.push(pgValue(row[c])));
        });
        await dst.query(
          `INSERT INTO "${table}" (${colSql}) VALUES ${tuples.join(', ')}`,
          params
        );
        copied += rows.length;
        offset += rows.length;
        if (rows.length < CHUNK) break;
      }
      const [[{ c }]] = await src.query(
        `SELECT COUNT(*) AS c FROM \`${table}\``
      );
      counts[table] = { source: Number(c), copied };
    }

    for (const table of PG_IDENTITY_TABLES) {
      await dst.query(
        `SELECT setval(pg_get_serial_sequence($1, 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 1))`,
        [table]
      );
    }

    const ok = Object.values(counts).every((v) => v.source === v.copied);
    return NextResponse.json({
      success: ok,
      message: ok
        ? 'All tables copied. Safe to flip DB_DRIVER=pg and redeploy.'
        : 'Copy finished but some counts differ — run again.',
      counts,
      seconds: Math.round((Date.now() - started) / 1000),
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  } finally {
    await src.end().catch(() => {});
    await dst.end().catch(() => {});
  }
}
