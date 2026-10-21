import { pool } from '@/lib/pg';

import type { Promo, Redemption } from '@/@types/promo';

/**
 * Mengambil daftar promo aktif yang bisa ditukar pelanggan.
 *
 * @returns daftar promo aktif, diurutkan dari yang paling murah.
 */
export const listActivePromos = async (): Promise<Promo[]> => {
  const result = await pool.query<Promo>(
    `
    SELECT id, name, description, points_cost, stock, is_active, created_at, updated_at
      FROM promos
     WHERE is_active = TRUE AND stock > 0
     ORDER BY points_cost, name
    `,
  );

  return result.rows;
};

/**
 * Mengambil riwayat penukaran promo seorang pelanggan.
 *
 * @param userId - ID pelanggan.
 * @returns daftar penukaran terbaru.
 */
export const listMyRedemptions = async (userId: string): Promise<Redemption[]> => {
  const result = await pool.query<Redemption>(
    `
    SELECT id, user_id, promo_id, promo_name, points_cost, status, note, created_at, updated_at
      FROM redemptions
     WHERE user_id = $1
     ORDER BY created_at DESC
    `,
    [userId],
  );

  return result.rows;
};
