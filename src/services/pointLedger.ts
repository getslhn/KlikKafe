import 'server-only';

import { POINT_RULE_CODES } from '@/helpers/points';
import { STAMP_GOAL } from '@/helpers/stamps';

import type { PoolClient } from 'pg';
import type { PointRuleCode } from '@/helpers/points';
import type { PointTransactionType } from '@/@types/loyalty';

/**
 * Menulis satu transaksi ke ledger poin.
 *
 * @param client - client transaksi database.
 * @param params - data transaksi poin.
 * @returns `void`.
 */
export const addPointTransaction = async (
  client: PoolClient,
  params: {
    userId: string;
    type: PointTransactionType;
    points: number;
    description: string;
    orderId?: string | null;
    promoId?: string | null;
    redemptionId?: string | null;
    createdBy?: string | null;
  },
): Promise<void> => {
  await client.query(
    `
    INSERT INTO point_transactions (
      user_id, type, points, description, order_id, promo_id, redemption_id, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `,
    [
      params.userId,
      params.type,
      params.points,
      params.description,
      params.orderId ?? null,
      params.promoId ?? null,
      params.redemptionId ?? null,
      params.createdBy ?? null,
    ],
  );
};

/**
 * Mengambil nilai poin pada aturan tertentu.
 *
 * Aturan yang tidak ada atau nonaktif dianggap bernilai 0 poin, sehingga
 * aktivitas yang tidak diatur tidak pernah memberi poin diam-diam.
 *
 * @param client - client transaksi database.
 * @param code - kode aturan poin.
 * @returns nilai poin aturan (0 bila tidak aktif).
 */
export const getRulePoints = async (client: PoolClient, code: PointRuleCode): Promise<number> => {
  const result = await client.query<{ points: number }>(
    `
    SELECT points
      FROM point_rules
     WHERE code = $1 AND is_active = TRUE
    `,
    [code],
  );

  return result.rows[0]?.points ?? 0;
};

/**
 * Memberi poin kepada pelanggan setelah pesanan selesai.
 *
 * Poin pesanan diambil dari aturan `order_completed`. Bila kartu stamp
 * pelanggan menjadi penuh, bonus dari aturan `stamp_full` juga diberikan.
 *
 * @param client - client transaksi database.
 * @param params - data pesanan dan jumlah stamp terbaru.
 * @returns `void`.
 */
export const awardOrderPoints = async (
  client: PoolClient,
  params: { userId: string; orderId: string; orderNumber: string; stampCount: number },
): Promise<void> => {
  const orderPoints = await getRulePoints(client, POINT_RULE_CODES.orderCompleted);

  if (orderPoints > 0) {
    await addPointTransaction(client, {
      userId: params.userId,
      type: 'earn',
      points: orderPoints,
      description: `Poin pesanan ${params.orderNumber}`,
      orderId: params.orderId,
    });
  }

  if (params.stampCount > 0 && params.stampCount % STAMP_GOAL === 0) {
    const stampPoints = await getRulePoints(client, POINT_RULE_CODES.stampFull);

    if (stampPoints > 0) {
      await addPointTransaction(client, {
        userId: params.userId,
        type: 'earn',
        points: stampPoints,
        description: `Bonus kartu stamp penuh (${params.stampCount} stamp)`,
        orderId: params.orderId,
      });
    }
  }
};

/**
 * Menambahkan atau mengurangi poin pelanggan secara manual oleh admin.
 *
 * @param client - client transaksi database.
 * @param params - data penyesuaian poin.
 * @returns `void`.
 */
export const adjustPoints = async (
  client: PoolClient,
  params: { userId: string; points: number; description: string; createdBy: string },
): Promise<void> => {
  await addPointTransaction(client, {
    userId: params.userId,
    type: 'adjust',
    points: params.points,
    description: params.description,
    createdBy: params.createdBy,
  });
};
