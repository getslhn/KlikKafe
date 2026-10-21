import { pool } from '@/lib/pg';

import type { PointTransaction } from '@/@types/loyalty';

/**
 * Mengambil saldo poin seorang pelanggan.
 *
 * Saldo dihitung dari ledger transaksi, jadi selalu sama dengan
 * penjumlahan seluruh perolehan dan pemakaian poin.
 *
 * @param userId - ID pelanggan.
 * @returns saldo poin (0 bila belum ada transaksi).
 */
export const getPointBalance = async (userId: string): Promise<number> => {
  const result = await pool.query<{ balance: string }>(
    `
    SELECT COALESCE(SUM(points), 0)::text AS balance
      FROM point_transactions
     WHERE user_id = $1
    `,
    [userId],
  );

  return Number.parseInt(result.rows[0]?.balance ?? '0', 10);
};

/**
 * Mengambil riwayat transaksi poin seorang pelanggan.
 *
 * @param userId - ID pelanggan.
 * @param limit - jumlah baris maksimum.
 * @returns daftar transaksi poin terbaru.
 */
export const listMyPointTransactions = async (
  userId: string,
  limit = 50,
): Promise<(PointTransaction & { order_number: string | null })[]> => {
  const result = await pool.query<PointTransaction & { order_number: string | null }>(
    `
    SELECT pt.id, pt.user_id, pt.type, pt.points, pt.description, pt.order_id,
           pt.created_by, pt.created_at, o.order_number
      FROM point_transactions pt
      LEFT JOIN orders o ON o.id = pt.order_id
     WHERE pt.user_id = $1
     ORDER BY pt.created_at DESC
     LIMIT $2
    `,
    [userId, limit],
  );

  return result.rows;
};
