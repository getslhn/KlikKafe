import { pool } from '@/lib/pg';

import type { AuditLog } from '@/@types/audit';

/**
 * Mengambil catatan aktivitas mutasi terbaru.
 *
 * @param limit - jumlah baris yang diambil.
 * @param action - kode aktivitas untuk disaring (opsional).
 * @returns daftar catatan audit, terbaru lebih dulu.
 */
export const listAuditLogs = async (limit = 100, action?: string): Promise<AuditLog[]> => {
  const result = action
    ? await pool.query<AuditLog>(
        `
        SELECT id, actor_id, actor_name, action, entity_type, entity_id, detail, created_at
          FROM audit_logs
         WHERE action = $1
         ORDER BY created_at DESC
         LIMIT $2
        `,
        [action, limit],
      )
    : await pool.query<AuditLog>(
        `
        SELECT id, actor_id, actor_name, action, entity_type, entity_id, detail, created_at
          FROM audit_logs
         ORDER BY created_at DESC
         LIMIT $1
        `,
        [limit],
      );

  return result.rows;
};

/**
 * Mengambil daftar kode aktivitas yang pernah tercatat.
 *
 * @returns daftar kode aktivitas unik.
 */
export const listAuditActionCodes = async (): Promise<string[]> => {
  const result = await pool.query<{ action: string }>(
    `
    SELECT DISTINCT action
      FROM audit_logs
     ORDER BY action
    `,
  );

  return result.rows.map((row) => row.action);
};
