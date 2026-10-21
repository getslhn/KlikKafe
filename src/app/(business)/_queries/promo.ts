import { pool } from '@/lib/pg';

import type { Promo, RedemptionStatus, RedemptionView } from '@/@types/promo';

/**
 * Mengambil seluruh promo untuk admin.
 *
 * @returns daftar promo, aktif lebih dulu.
 */
export const listPromos = async (): Promise<Promo[]> => {
  const result = await pool.query<Promo>(
    `
    SELECT id, name, description, points_cost, stock, is_active, created_at, updated_at
      FROM promos
     ORDER BY is_active DESC, points_cost, name
    `,
  );

  return result.rows;
};

/**
 * Mengambil daftar penukaran promo untuk admin.
 *
 * @param options - batas, offset, dan filter status (opsional).
 * @returns daftar penukaran promo terbaru.
 */
export const listRedemptions = async (options: {
  limit: number;
  offset: number;
  status?: RedemptionStatus | null;
}): Promise<RedemptionView[]> => {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (options.status) {
    params.push(options.status);
    conditions.push(`r.status = $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  params.push(options.limit, options.offset);

  const result = await pool.query<RedemptionView>(
    `
    SELECT r.id, r.user_id, r.promo_id, r.promo_name, r.points_cost, r.status, r.note,
           r.created_at, r.updated_at, u.name AS customer_name
      FROM redemptions r
      JOIN users u ON u.id = r.user_id
      ${where}
     ORDER BY r.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}
    `,
    params,
  );

  return result.rows;
};
