// Applies new db/migrations/*.sql files, in name order, each in its own transaction.
// Usage: `pnpm db:migrate` (reads DATABASE_URL from .env.local or the environment).
import { readdir, readFile } from 'node:fs/promises';
import { Pool } from '@neondatabase/serverless';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set (add it to .env.local).');
  process.exit(1);
}

const dir = new URL('../db/migrations/', import.meta.url);
const pool = new Pool({ connectionString: url });
const client = await pool.connect();

try {
  await client.query(
    'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
  );
  const { rows } = await client.query('SELECT name FROM schema_migrations');
  const applied = new Set(rows.map((row) => row.name));
  const files = (await readdir(dir)).filter((file) => file.endsWith('.sql')).sort();

  for (const file of files.filter((name) => !applied.has(name))) {
    const sql = await readFile(new URL(file, dir), 'utf8');
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`Applied ${file}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }
  console.log('Migrations up to date.');
} finally {
  client.release();
  await pool.end();
}
