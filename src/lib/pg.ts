import 'server-only';

import { Pool } from 'pg';

import { env } from '@/config/env';

import type { PoolClient } from 'pg';

const globalForPg = globalThis as unknown as { pgPool?: Pool };

/** Satu pool per proses; di dev di-cache di `globalThis` agar HMR tidak menumpuk koneksi. */
export const pool: Pool = globalForPg.pgPool ?? new Pool({ connectionString: env.databaseUrl });

if (!env.isProduction) globalForPg.pgPool = pool;

/**
 * Menjalankan beberapa query dalam satu transaksi: COMMIT bila sukses,
 * ROLLBACK bila ada exception (exception dilempar ulang ke pemanggil).
 *
 * @param work - fungsi yang menerima client transaksi; semua query di
 * dalamnya WAJIB memakai client ini, bukan `pool`.
 * @returns nilai kembalian `work`.
 */
export const withTransaction = async <T>(work: (client: PoolClient) => Promise<T>): Promise<T> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await work(client);

    await client.query('COMMIT');

    return result;
  } catch (err: unknown) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};
