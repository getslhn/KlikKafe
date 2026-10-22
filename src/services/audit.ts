import 'server-only';

import { logError } from '@/helpers/logger';
import { pool } from '@/lib/pg';

import type { AuthUser } from '@/@types/globals';

/**
 * Kode aktivitas yang dicatat pada audit log.
 *
 * Nilai kode dipakai sebagai filter di dasbor admin, jadi harus konsisten.
 */
export const AUDIT_ACTIONS = {
  orderStatusUpdated: 'order.status_updated',
  manualOrderCreated: 'order.manual_created',
  customerCreated: 'customer.created',
  menuItemSaved: 'menu.item_saved',
  tableSaved: 'table.saved',
  tableStatusUpdated: 'table.status_updated',
  bookingStatusUpdated: 'booking.status_updated',
  itemAvailabilityToggled: 'menu.availability_toggled',
  pointsAdjusted: 'points.adjusted',
  pointRuleUpdated: 'points.rule_updated',
  promoSaved: 'promo.saved',
  promoRedeemed: 'promo.redeemed',
  redemptionStatusUpdated: 'promo.redemption_status_updated',
  announcementSaved: 'announcement.saved',
  articleSaved: 'article.saved',
  leaderboardToggled: 'leaderboard.toggled',
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];

type LogAuditParams = {
  /** Kode aktivitas. */
  action: AuditAction;
  /** Pelaku aksi (admin atau pelanggan). */
  actor?: AuthUser | null;
  /** Jenis objek yang diubah. */
  entityType?: string;
  /** ID objek yang diubah. */
  entityId?: string;
  /** Keterangan singkat perubahan. */
  detail?: string;
};

/**
 * Mencatat aktivitas mutasi ke audit log.
 *
 * Kegagalan pencatatan tidak pernah menggagalkan aksi utama: error hanya
 * dicatat ke log aplikasi.
 *
 * @param params - aktivitas yang dicatat.
 * @returns `void`.
 */
export const logAudit = async (params: LogAuditParams): Promise<void> => {
  try {
    await pool.query(
      `
      INSERT INTO audit_logs (actor_id, actor_name, action, entity_type, entity_id, detail)
      VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        params.actor?.id ?? null,
        params.actor?.name ?? '',
        params.action,
        params.entityType ?? '',
        params.entityId ?? '',
        params.detail ?? '',
      ],
    );
  } catch (err: unknown) {
    logError('audit-log', err);
  }
};
