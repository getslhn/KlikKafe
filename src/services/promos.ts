import 'server-only';

import { AppError } from '@/helpers/appError';
import { withTransaction } from '@/lib/pg';
import { addPointTransaction } from '@/services/pointLedger';

import type { Redemption, RedemptionStatus } from '@/@types/promo';

/**
 * Menukar promo dengan poin pelanggan.
 *
 * Seluruh pemeriksaan (promo aktif, stok tersedia, saldo cukup) dan
 * pengurangan poin dijalankan dalam satu transaksi dengan baris promo
 * dikunci, sehingga stok tidak bisa terpakai dua kali bersamaan.
 *
 * @param params - ID pelanggan dan ID promo yang ditukar.
 * @returns penukaran yang baru dibuat.
 */
export const redeemPromo = async (params: {
  userId: string;
  promoId: string;
}): Promise<Redemption> =>
  withTransaction(async (client) => {
    const promoResult = await client.query<{
      id: string;
      name: string;
      points_cost: number;
      stock: number;
      is_active: boolean;
    }>(
      `
      SELECT id, name, points_cost, stock, is_active
        FROM promos
       WHERE id = $1
       FOR UPDATE
      `,
      [params.promoId],
    );

    const promo = promoResult.rows[0];

    if (!promo) throw new AppError('NOT_FOUND');
    if (!promo.is_active) throw new AppError('PROMO_UNAVAILABLE');
    if (promo.stock <= 0) throw new AppError('PROMO_OUT_OF_STOCK');

    const balanceResult = await client.query<{ balance: number }>(
      `
      SELECT COALESCE(SUM(points), 0)::int AS balance
        FROM point_transactions
       WHERE user_id = $1
      `,
      [params.userId],
    );

    const balance = balanceResult.rows[0]?.balance ?? 0;

    if (balance < promo.points_cost) throw new AppError('INSUFFICIENT_POINTS');

    const redemptionResult = await client.query<Redemption>(
      `
      INSERT INTO redemptions (user_id, promo_id, promo_name, points_cost, status)
      VALUES ($1, $2, $3, $4, 'pending')
      RETURNING id, user_id, promo_id, promo_name, points_cost, status, note,
                created_at, updated_at
      `,
      [params.userId, promo.id, promo.name, promo.points_cost],
    );

    const redemption = redemptionResult.rows[0];

    await client.query(
      `
      UPDATE promos
         SET stock = stock - 1,
             updated_at = NOW()
       WHERE id = $1
      `,
      [promo.id],
    );

    await addPointTransaction(client, {
      userId: params.userId,
      type: 'redeem',
      points: -promo.points_cost,
      description: `Tukar promo ${promo.name}`,
      promoId: promo.id,
      redemptionId: redemption.id,
    });

    return redemption;
  });

/**
 * Mengubah status penukaran promo oleh admin.
 *
 * Penukaran yang ditolak mengembalikan poin pelanggan dan stok promo.
 * Status hanya bisa diubah satu kali, dari `pending`.
 *
 * @param params - ID penukaran, status baru, catatan, dan admin pemroses.
 * @returns penukaran yang diperbarui.
 */
export const setRedemptionStatus = async (params: {
  redemptionId: string;
  status: RedemptionStatus;
  note: string;
  actorId: string;
}): Promise<Redemption> =>
  withTransaction(async (client) => {
    const currentResult = await client.query<Redemption>(
      `
      SELECT id, user_id, promo_id, promo_name, points_cost, status, note, created_at, updated_at
        FROM redemptions
       WHERE id = $1
       FOR UPDATE
      `,
      [params.redemptionId],
    );

    const current = currentResult.rows[0];

    if (!current) throw new AppError('NOT_FOUND');
    if (current.status !== 'pending') throw new AppError('CONFLICT');

    const updatedResult = await client.query<Redemption>(
      `
      UPDATE redemptions
         SET status = $2,
             note = CASE WHEN $3 = '' THEN note ELSE $3 END,
             updated_at = NOW()
       WHERE id = $1
       RETURNING id, user_id, promo_id, promo_name, points_cost, status, note,
                 created_at, updated_at
      `,
      [params.redemptionId, params.status, params.note],
    );

    const redemption = updatedResult.rows[0];

    if (params.status === 'rejected') {
      await client.query(
        `
        UPDATE promos
           SET stock = stock + 1,
               updated_at = NOW()
         WHERE id = $1
        `,
        [current.promo_id],
      );

      await addPointTransaction(client, {
        userId: current.user_id,
        type: 'adjust',
        points: current.points_cost,
        description: `Pengembalian poin promo ${current.promo_name}`,
        promoId: current.promo_id,
        redemptionId: current.id,
        createdBy: params.actorId,
      });
    }

    return redemption;
  });
