/**
 * Konstanta tampilan untuk promo dan penukaran promo.
 *
 * Murni label, sehingga aman dipakai di server maupun client component.
 */

import type { RedemptionStatus } from '@/@types/promo';

/** Label tampilan untuk status penukaran promo. */
export const REDEMPTION_STATUS_LABELS: Record<RedemptionStatus, string> = {
  pending: 'Menunggu',
  fulfilled: 'Selesai',
  rejected: 'Ditolak',
};

/**
 * Memeriksa apakah status penukaran masih bisa diproses admin.
 *
 * @param status - status penukaran.
 * @returns `true` bila penukaran belum diproses.
 */
export const isRedemptionProcessable = (status: RedemptionStatus): boolean => status === 'pending';
