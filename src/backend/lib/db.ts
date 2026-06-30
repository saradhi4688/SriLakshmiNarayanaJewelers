import { Pool, neonConfig, neon } from '@neondatabase/serverless';
import ws from 'ws';

// Neon Serverless requires a WebSocket constructor when used in Node.js environments (like Next.js Server Components/API routes)
neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be a Neon postgres connection string');
}

// Global pool for serverless caching
const globalForDb = globalThis as unknown as {
  pool: Pool | undefined;
};

export const sql = neon(process.env.DATABASE_URL);
export const pool = globalForDb.pool ?? new Pool({ connectionString: process.env.DATABASE_URL });

if (process.env.NODE_ENV !== 'production') globalForDb.pool = pool;

/**
 * Standardized database transaction helper.
 * Ensures all nested CRUD operations safely rollback automatically if any part of the query fails.
 */
export async function withTransaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
