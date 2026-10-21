import { pool } from '@/lib/pg';

import type {
  CustomerPointBalance,
  LeaderboardEntry,
  PointRule,
  PointTransactionView,
} from '@/@types/loyalty';

/**
 * Mengambil daftar aturan poin.
 *
 * @returns seluruh aturan poin, diurutkan berdasarkan kode.
 */
export const listPointRules = async (): Promise<PointRule[]> => {
  const result = await pool.query<PointRule>(
    `
    SELECT id, code, label, points, is_active, created_at, updated_at
      FROM point_rules
     ORDER BY code
    `,
  );

  return result.rows;
};

/**
 * Mengambil daftar transaksi poin untuk admin.
 *
 * @param options - batas, offset, dan filter nama pelanggan (opsional).
 * @returns daftar transaksi poin terbaru.
 */
export const listPointTransactions = async (options: {
  limit: number;
  offset: number;
}): Promise<PointTransactionView[]> => {
  const result = await pool.query<PointTransactionView>(
    `
    SELECT pt.id, pt.user_id, pt.type, pt.points, pt.description, pt.order_id,
           pt.created_by, pt.created_at, o.order_number, u.name AS customer_name
      FROM point_transactions pt
      JOIN users u ON u.id = pt.user_id
      LEFT JOIN orders o ON o.id = pt.order_id
     ORDER BY pt.created_at DESC
     LIMIT $1 OFFSET $2
    `,
    [options.limit, options.offset],
  );

  return result.rows;
};

/**
 * Mengambil saldo poin seluruh pelanggan.
 *
 * Pelanggan tanpa transaksi tetap ditampilkan dengan saldo 0.
 *
 * @param options - batas dan offset.
 * @returns daftar pelanggan beserta saldo poinnya.
 */
export const listCustomerBalances = async (options: {
  limit: number;
  offset: number;
}): Promise<CustomerPointBalance[]> => {
  const result = await pool.query<CustomerPointBalance>(
    `
    SELECT u.id AS user_id, u.name, u.phone, COALESCE(SUM(pt.points), 0)::int AS balance
      FROM users u
      LEFT JOIN point_transactions pt ON pt.user_id = u.id
     WHERE u.role = 'customer'
     GROUP BY u.id, u.name, u.phone
     ORDER BY balance DESC, u.name
     LIMIT $1 OFFSET $2
    `,
    [options.limit, options.offset],
  );

  return result.rows;
};

/**
 * Mengambil papan peringkat pelanggan berdasarkan saldo poin.
 *
 * @param limit - jumlah peringkat yang ditampilkan.
 * @returns daftar peringkat teratas.
 */
export const getLeaderboard = async (limit = 10): Promise<LeaderboardEntry[]> => {
  const result = await pool.query<{ user_id: string; name: string; balance: number }>(
    `
    SELECT u.id AS user_id, u.name, COALESCE(SUM(pt.points), 0)::int AS balance
      FROM users u
      JOIN point_transactions pt ON pt.user_id = u.id
     WHERE u.role = 'customer'
     GROUP BY u.id, u.name
     HAVING COALESCE(SUM(pt.points), 0) > 0
     ORDER BY balance DESC, u.name
     LIMIT $1
    `,
    [limit],
  );

  return result.rows.map((row, index) => ({ ...row, rank: index + 1 }));
};

/**
 * Memeriksa apakah sebuah ID milik pelanggan.
 *
 * @param userId - ID yang dicek.
 * @returns `true` bila ID tersebut adalah pelanggan.
 */
export const isCustomer = async (userId: string): Promise<boolean> => {
  const result = await pool.query<{ exists: boolean }>(
    `
    SELECT EXISTS(SELECT 1 FROM users WHERE id = $1 AND role = 'customer') AS exists
    `,
    [userId],
  );

  return result.rows[0]?.exists ?? false;
};
