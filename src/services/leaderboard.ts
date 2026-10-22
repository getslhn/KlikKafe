import 'server-only';

import { pool } from '@/lib/pg';

import type { LeaderboardEntry } from '@/@types/loyalty';

/**
 * Mengambil papan peringkat pelanggan berdasarkan saldo poin.
 *
 * Hanya pelanggan dengan saldo poin positif yang masuk peringkat.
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
