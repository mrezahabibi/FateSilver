import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.isProduction ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
});

pool.on('error', (err) => {
  // A idle client error should never crash the whole process.
   
  console.error('Unexpected PostgreSQL pool error:', err);
});

/**
 * Thin query helper. Always use parameterized queries ($1, $2, ...) —
 * never string-interpolate user input into SQL.
 */
export async function query(text, params = []) {
  return pool.query(text, params);
}

/**
 * Run a callback inside a transaction. Rolls back automatically on error.
 */
export async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
